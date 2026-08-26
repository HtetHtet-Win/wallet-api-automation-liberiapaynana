import { test, expect, APIRequestContext } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import {
  getBaseUrlForWallet,
  loadEnvironmentConfig
} from '../../../config/environment-config.js';
import { loadWalletCredential } from '../../../config/wallet-config.js';
import { ApiClient } from '../../../api/client/api-client.js';
import { TransactionResponse } from '../../../api/models/transaction-models.js';
import { validateNegativeResponse } from '../../../api/validators/negative-transaction-validator.js';

const defaultPayerWallet = process.env.TEST_ENV === 'togo'
  ? 'wallet1'
  : 'DemoDFSP1';
const payerWallet = process.env.PAYER_WALLET ?? defaultPayerWallet;
const expectedStatus = Number(process.env.MISSING_AUTH_EXPECTED_STATUS ?? '417');
const expectedStatusCode = process.env.MISSING_AUTH_EXPECTED_STATUS_CODE ?? '3102';
const expectedDetailedDescription =
  process.env.MISSING_AUTH_EXPECTED_DESCRIPTION ?? 'Missing mandatory header: authorization.';

const environment = loadEnvironmentConfig();
const credential = loadWalletCredential(payerWallet);
const destinationWallet = process.env.TEST_ENV === 'togo'
  ? 'wallet2'
  : 'DemoDFSP2';
const requestBody = {
  homeTransactionId: randomUUID(),
  from: {
    fspId: credential.fspiopSource,
    idType: 'MSISDN',
    idValue: '9883877142',
    type: 'CONSUMER'
  },
  to: {
    fspId: destinationWallet,
    idType: 'MSISDN',
    idValue: '9883877143',
    type: 'CONSUMER'
  },
  amount: '1',
  currency: 'XOF',
  amountType: 'SEND',
  transactionType: 'TRANSFER',
  subScenario: 'PERSON_TO_PERSON'
};

test('Missing Authorization header is rejected', async ({ request }) => {
  const requestWithoutAuthorization = {
    fetch: async (...args: Parameters<APIRequestContext['fetch']>) => {
      const options = args[1];
      const headers = options?.headers;
      const authorization = headers instanceof Headers
        ? headers.get('Authorization')
        : Array.isArray(headers)
          ? headers.find(([name]) => name.toLowerCase() === 'authorization')?.[1]
          : headers?.['Authorization'] ?? headers?.['authorization'];

      expect(authorization).toBeUndefined();
      return request.fetch(...args);
    }
  } as APIRequestContext;

  const client = new ApiClient(
    requestWithoutAuthorization,
    {
      ...environment,
      baseUrl: getBaseUrlForWallet(environment, payerWallet)
    },
    credential,
    false
  );

  const result = await client.post<TransactionResponse>(
    'Negative - Missing Authorization',
    '/sendmoney',
    requestBody
  );

  await validateNegativeResponse(
    result.status,
    result.body,
    expectedStatus,
    expectedStatusCode,
    undefined,
    undefined,
    expectedDetailedDescription
  );
});
