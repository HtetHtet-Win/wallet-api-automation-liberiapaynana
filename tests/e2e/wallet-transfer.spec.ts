import { test, expect } from '@playwright/test';
import { loadTestData } from '../../utils/test-data.js';
import { TransactionService } from '../../api/services/transaction-service.js';
import { WalletTransferData } from '../../api/models/transaction-models.js';
const data = loadTestData<WalletTransferData[]>('positive', 'wallet-transfer.json');
import { validateCreateRequest, validateCreateResponse, validateAcceptPartyResponse, validateAcceptQuoteResponse } from '../../api/validators/transaction-validator.js';

for (const scenario of data as WalletTransferData[]) {
  test(`E2E | ${scenario.name}`, async ({ request }) => {
    const service = new TransactionService(request);
    const createRequest = service.buildCreateRequest(scenario);
    validateCreateRequest(createRequest);
    const created = await service.createTransaction(scenario.sourceWallet.fspId, createRequest);   
    await test.step('Validate POST /sendmoney HTTP status', async () => expect(created.status).toBe(200));
    validateCreateResponse(created.body, createRequest);
    const party = await service.acceptParty(scenario.sourceWallet.fspId, created.body.transferId, { acceptParty: true, amount: createRequest.amount });
    await test.step('Validate PUT /sendmoney accept party HTTP status', async () => expect(party.status).toBe(200));
    validateAcceptPartyResponse(party.body, createRequest, created.body.transferId);
    const quote = await service.acceptQuote(scenario.sourceWallet.fspId, created.body.transferId, { acceptQuote: true });
    await test.step('Validate PUT /sendmoney accept quote HTTP status', async () => expect(quote.status).toBe(200));
    validateAcceptQuoteResponse(quote.body, createRequest, created.body.transferId);
  });
}
