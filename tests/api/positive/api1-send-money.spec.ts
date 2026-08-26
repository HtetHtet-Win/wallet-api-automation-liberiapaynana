import { test, expect } from '@playwright/test';
import { loadTestData } from '../../../utils/test-data.js';
import { TransactionService } from '../../../api/services/transaction-service.js';
import { WalletTransferData } from '../../../api/models/transaction-models.js';
const data = loadTestData<WalletTransferData[]>('positive', 'wallet-transfer.json');
import { validateCreateRequest, validateCreateResponse, validateCommon } from '../../../api/validators/transaction-validator.js';

for (const scenario of data as WalletTransferData[]) {
  test(`Post Send Money | ${scenario.name}`, async ({ request }) => {
    const service = new TransactionService(request);
    const createRequest = service.buildCreateRequest(scenario);
    await test.step('Validate POST /sendmoney request', async () => validateCreateRequest(createRequest));
    const result = await test.step('Execute POST /sendmoney', async () => service.createTransaction(scenario.sourceWallet.fspId, createRequest));
    await test.step('Validate POST /sendmoney HTTP status', async () => expect(result.status).toBe(200));
    await test.step('Validate POST /sendmoney response common fields', async () => validateCommon(result.body, createRequest));
    await test.step('Validate POST /sendmoney response', async () => validateCreateResponse(result.body, createRequest));
  });
}
