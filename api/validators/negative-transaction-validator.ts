import { expect, test } from '@playwright/test';
import {
  AcceptPartyRequest,
  AcceptQuoteRequest,
  CreateTransactionRequest,
  TransactionResponse
} from '../models/transaction-models.js';

async function validateField(
  field: string,
  actual: unknown,
  expected: unknown,
  mode: 'equal' | 'contains' = 'equal'
): Promise<void> {
  if (mode === 'contains') {
    await test.step(
      `${field} | Expected to contain: ${expected} | Actual: ${actual}`,
      async () => {
        expect(actual).toContain(expected);
      }
  );
  } else {
    await test.step(
      `${field} | Expected: ${expected} | Actual: ${actual}`,
      async () => {
        expect(actual).toBe(expected);
      }
    );
  }
}
export async function validateNegativeResponse(
  status: number,
  body: TransactionResponse,
  expectedStatus: number,
  expectedStatusCode?: string,
  expectedMessage?: string,
  expectedLocaleMessage?: string,
  expectedDetailedDescription?: string
): Promise<void> {

// console.log({
//   expectedStatus,
//   expectedStatusCode,
//   expectedMessage,
//   expectedLocaleMessage,
//   expectedDetailedDescription
// });

await validateField('HTTP status', status, expectedStatus);
if(expectedStatusCode !== undefined) {
  await validateField('statusCode', body.statusCode, expectedStatusCode);
}
if(expectedMessage !== undefined) {
  await validateField('message', body.message, expectedMessage);
}
if(expectedLocaleMessage !== undefined) {
  await validateField('localeMessage', body.localeMessage, expectedLocaleMessage);
}
if(expectedDetailedDescription !== undefined) {
  await validateField('detailedDescription', body.detailedDescription, expectedDetailedDescription, 'contains');
}
}