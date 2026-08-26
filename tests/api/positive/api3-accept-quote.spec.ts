import { test, expect } from '@playwright/test';
import { loadTestData } from '../../../utils/test-data.js';
import { TransactionService } from '../../../api/services/transaction-service.js';
import { WalletTransferData } from '../../../api/models/transaction-models.js';
const data = loadTestData<WalletTransferData[]>('positive', 'wallet-transfer.json');
import { validateAcceptQuoteRequest, validateAcceptQuoteResponse } from '../../../api/validators/transaction-validator.js';

for (const scenario of data as WalletTransferData[]) {
  test(`Accept Quote | ${scenario.name}`, async ({ request }) => {
    const service = new TransactionService(request);
    const createRequest = service.buildCreateRequest(scenario);
    const created = await service.createTransaction(scenario.sourceWallet.fspId, createRequest);
    expect(created.status).toBe(200);
    const party = await service.acceptParty(scenario.sourceWallet.fspId, created.body.transferId, { acceptParty: true, amount: createRequest.amount });
    expect(party.status).toBe(200);
    const body = { acceptQuote: true };
    validateAcceptQuoteRequest(created.body.transferId, body, party.body);
    const result = await service.acceptQuote(scenario.sourceWallet.fspId, created.body.transferId, body);
    expect(result.status).toBe(200);
    validateAcceptQuoteResponse(result.body, createRequest, created.body.transferId);
  });
}
