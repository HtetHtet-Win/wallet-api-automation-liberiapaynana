import { test, expect } from '@playwright/test';
import { loadTestData } from '../../../utils/test-data.js';
import { TransactionService } from '../../../api/services/transaction-service.js';
import { WalletTransferData } from '../../../api/models/transaction-models.js';
const positiveData = loadTestData<WalletTransferData[]>('positive', 'wallet-transfer.json');
const negativeData = loadTestData<any[]>('negative', 'lib/acceptquote-negative.json');

import { validateNegativeResponse } from '../../../api/validators/transaction-validator.js';

const base = positiveData[0] as WalletTransferData;
for (const negative of negativeData) {
  test(`API 3 Negative | ${negative.name}`, async ({ request }) => {
    const service = new TransactionService(request);
    const createRequest = service.buildCreateRequest(base);
    const created = await service.createTransaction(base.sourceWallet.fspId, createRequest);
    expect(created.status).toBe(200);
    const result = await service.acceptQuote(base.sourceWallet.fspId, created.body.transferId, { acceptQuote: true });
    validateNegativeResponse(result.status, result.body, negative.expectedStatus, negative.expectedErrorCode);
  });
}
