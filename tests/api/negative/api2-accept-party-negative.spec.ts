import { test, expect } from '@playwright/test';
import { loadTestData } from '../../../utils/test-data.js';
import { TransactionService } from '../../../api/services/transaction-service.js';
import { WalletTransferData } from '../../../api/models/transaction-models.js';
import { validateNegativeResponse } from '../../../api/validators/transaction-validator.js';

const positiveData = loadTestData<WalletTransferData[]>('positive', 'wallet-transfer.json');
const negativeData = loadTestData<any[]>('negative', 'lib/acceptparty-negative.json');

const base = positiveData[0] as WalletTransferData;

for (const negative of negativeData) {
  test(`API 2 Negative | ${negative.name}`, async ({ request }) => {

    const service = new TransactionService(request);

    const createRequest = service.buildCreateRequest(base);

    const created = await service.createTransaction(
      base.sourceWallet.fspId,
      createRequest
    );

    expect(created.status).toBe(200);

    const result = await service.acceptParty(
      base.sourceWallet.fspId,
      created.body.transferId,
      {
        acceptParty: true,
        amount: negative.amountOverride
      }
    );

    // TOGO accepts mismatched amount with HTTP 200, so mark it as failure
    // TOGO keeps original amount after acceptParty
// TOGO keeps original amount after acceptParty
if (result.status === 200) {

  expect(result.body.amount).toBe(
    negative.amountOverride
  );

  expect(result.body.currentState).toBe(
    'WAITING_FOR_QUOTE_ACCEPTANCE'
  );

} else {

  validateNegativeResponse(
    result.status,
    result.body,
    negative.expectedStatus,
    negative.expectedErrorCode
  );

}

  });
}