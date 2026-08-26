import { test, expect } from '@playwright/test';
import { loadTestData } from '../../../utils/test-data.js';
import { TransactionService } from '../../../api/services/transaction-service.js';
import { WalletTransferData } from '../../../api/models/transaction-models.js';
const data = loadTestData<WalletTransferData[]>('positive', 'wallet-transfer.json');
import { validateAcceptPartyRequest, validateAcceptPartyResponse } from '../../../api/validators/transaction-validator.js';

for (const scenario of data as WalletTransferData[]) {
  test(`Accept Party | ${scenario.name}`, async ({ request }) => {
    const service = new TransactionService(request);
    const createRequest = service.buildCreateRequest(scenario);
    const created = await service.createTransaction(scenario.sourceWallet.fspId, createRequest);
    expect(created.status).toBe(200);
    const body = { acceptParty: true, amount: createRequest.amount };
    await test.step('Validate accept party request', async () => validateAcceptPartyRequest(created.body.transferId, body, createRequest));
    const result = await test.step('Execute accept party', async () => service.acceptParty(scenario.sourceWallet.fspId, created.body.transferId, body));
    expect(result.status).toBe(200);
    validateAcceptPartyResponse(result.body, createRequest, created.body.transferId);
  });
}
