import { APIRequestContext } from '@playwright/test';
import { EnvironmentConfig } from '../../config/environment-config.js';
import { WalletCredential } from '../../config/wallet-config.js';
import { signRequestBody } from '../auth/jwt-signer.js';
import { ApiResult } from '../models/transaction-models.js';
import { logRequest, logResponse } from '../../utils/logger.js';

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly environment: EnvironmentConfig,
    private readonly credential: WalletCredential,
    private readonly includeAuthorization = true
  ) {}

  async post<T>(name: string, endpoint: string, body: unknown): Promise<ApiResult<T>> {
    return this.send<T>(name, 'POST', endpoint, body);
  }

  async put<T>(name: string, endpoint: string, body: unknown): Promise<ApiResult<T>> {
    return this.send<T>(name, 'PUT', endpoint, body);
  }

  private async send<T>(name: string, method: 'POST' | 'PUT', endpoint: string, body: unknown): Promise<ApiResult<T>> {
    if (!this.environment.baseUrl) {
      throw new Error('API client requires a baseUrl');
    }

    const url = `${this.environment.baseUrl.replace(/\/$/, '')}${endpoint}`;
    const payload = typeof body === 'string' ? body : JSON.stringify(body);
    const token = this.includeAuthorization
      ? await signRequestBody(payload, this.credential.privateKeyPem)
      : undefined;
    logRequest(name, method, url, body);

    const response = await this.request.fetch(url, {
      method,
      data: payload,
      timeout: this.environment.requestTimeoutMs,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Date: new Date().toUTCString(),
        'fspiop-source': this.credential.fspiopSource,
        ...(token ? { Authorization: token } : {})
      }
    });

    const text = await response.text();
    let responseBody: T;
    try { responseBody = JSON.parse(text) as T; }
    catch { responseBody = { rawBody: text } as T; }
    logResponse(response.status(), responseBody);
    return { status: response.status(), body: responseBody };
  }
}
