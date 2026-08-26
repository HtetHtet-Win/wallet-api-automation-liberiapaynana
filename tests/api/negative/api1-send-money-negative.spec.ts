import { test } from '@playwright/test';
import { loadTestData } from '../../../utils/test-data.js';
import { TransactionService } from '../../../api/services/transaction-service.js';
import { WalletTransferData } from '../../../api/models/transaction-models.js';
const negativeData = loadTestData<any[]>('negative', 'postsendmoney-negative.json');
import { validateNegativeResponse } from '../../../api/validators/negative-transaction-validator.js';

type NegativeCase = WalletTransferData & {
  expectedStatus: number;
  expectedStatusCode?: string;
  expectedMessage?: string;
  expectedLocaleMessage?: string;
  expectedDetailedDescription?: string;
};
for (const scenario of negativeData as NegativeCase[]) {
  test(`Post Send Money Negative | ${scenario.name}`, async ({ request }) => {
    const service = new TransactionService(request);
    const body = service.buildCreateRequest(scenario);
    const result = await service.createTransaction(scenario.sourceWallet.fspId, body);
    await validateNegativeResponse(result.status,result.body,scenario.expectedStatus,scenario.expectedStatusCode,scenario.expectedMessage,scenario.expectedLocaleMessage,scenario.expectedDetailedDescription
);  });
}
