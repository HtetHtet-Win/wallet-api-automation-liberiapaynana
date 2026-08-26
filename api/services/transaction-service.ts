import { APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Repair: Import getBaseUrlForWallet to support wallet-specific TOGO URLs
import {
  getBaseUrlForWallet,
  loadEnvironmentConfig
} from '../../config/environment-config.js';

import { loadWalletCredential } from '../../config/wallet-config.js';
import { ApiClient } from '../client/api-client.js';

import {
  AcceptPartyRequest,
  AcceptQuoteRequest,
  ApiResult,
  CreateTransactionRequest,
  TransactionResponse,
  WalletTransferData
} from '../models/transaction-models.js';

export class TransactionService {
  private readonly environment = loadEnvironmentConfig();

  constructor(private readonly request: APIRequestContext) {}

buildCreateRequest(data: WalletTransferData): CreateTransactionRequest {

  const request = {
    homeTransactionId: data.homeTransactionId,
    from: data.sourceWallet,
    to: data.destinationWallet,
    amount: data.amount,
    currency: data.currency,
    amountType: data.amountType,
    transactionType: data.transactionType,
    subScenario: data.subScenario,
    note: data.note
  };

  for (const field of data.removeFields ?? []) {
    delete request[field as keyof typeof request];
  }

  return request;
}

  private client(payerFspId: string): ApiClient {

    // Repair: Select wallet-specific base URL for TOGO based on payer wallet
    const baseUrl = getBaseUrlForWallet(
      this.environment,
      payerFspId
    );

    // Repair: Override baseUrl for the current payer while keeping other environment settings
    const walletEnvironment = {
      ...this.environment,
      baseUrl
    };

    return new ApiClient(
      this.request,
      walletEnvironment,
      loadWalletCredential(payerFspId)
    );
  }

  createTransaction(
    payerFspId: string,
    body: CreateTransactionRequest
  ): Promise<ApiResult<TransactionResponse>> {
    return this
      .client(payerFspId)
      .post(
        'POST /sendmoney - Create Transaction',
        '/sendmoney',
        body
      );
  }

  acceptParty(
    payerFspId: string,
    transferId: string,
    body: AcceptPartyRequest
  ): Promise<ApiResult<TransactionResponse>> {
    return this
      .client(payerFspId)
      .put(
        'API 2 - Accept Party',
        `/sendmoney/${encodeURIComponent(transferId)}`,
        body
      );
  }

  acceptQuote(
    payerFspId: string,
    transferId: string,
    body: AcceptQuoteRequest
  ): Promise<ApiResult<TransactionResponse>> {
    return this
      .client(payerFspId)
      .put(
        'API 3 - Accept Quote',
        `/sendmoney/${encodeURIComponent(transferId)}`,
        body
      );
  }
}