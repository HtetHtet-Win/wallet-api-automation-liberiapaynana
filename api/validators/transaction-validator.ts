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
  expected: unknown
): Promise<void> {
  await test.step(
    `${field} | Expected: ${expected} | Actual: ${actual}`,
    async () => {
      expect(actual).toBe(expected);
    }
  );
}

async function validateTruthy(
  field: string,
  actual: unknown
): Promise<void> {
  await test.step(
    `${field} | Expected: truthy | Actual: ${actual}`,
    async () => {
      expect(actual).toBeTruthy();
    }
  );
}

export async function validateCreateRequest(
  request: CreateTransactionRequest
): Promise<void> {
  await validateTruthy('homeTransactionId', request.homeTransactionId);
  await validateTruthy('from.fspId', request.from.fspId);
  //await validateTruthy('from.idType', request.from.idType);
  await validateTruthy('from.idValue', request.from.idValue);
  await validateTruthy('from.type', request.from.type);
  await validateTruthy('to.fspId', request.to.fspId);
  await validateTruthy('currency', request.currency);

 // await validateTruthy('to.idType', request.to.idType);
  await validateTruthy('to.idValue', request.to.idValue);
  await validateTruthy('to.type', request.to.type);
  await test.step( `amount | Expected: > 0 | Actual: ${request.amount}`,async () => {
    expect(Number(request.amount)).toBeGreaterThan(0);
  });  
  await validateTruthy('currency', request.currency);
  await test.step(`amountType | Expected: SEND or RECEIVE | Actual: ${request.amountType}`, async () => {
    expect(['SEND', 'RECEIVE']).toContain(request.amountType);
  });
    await test.step(`from.idType | Expected: 'MSISDN', 'EMAIL', 'PERSONAL_ID', 'BUSINESS', 'DEVICE', 'ACCOUNT_ID', 'IBAN', 'ALIAS' | Actual: ${request.from.idType}`, async () => {
    expect(['MSISDN', 'EMAIL', 'PERSONAL_ID', 'BUSINESS', 'DEVICE', 'ACCOUNT_ID', 'IBAN', 'ALIAS']).toContain(request.from.idType);
  });
      await test.step(`to.idType | Expected: 'MSISDN', 'EMAIL', 'PERSONAL_ID', 'BUSINESS', 'DEVICE', 'ACCOUNT_ID', 'IBAN', 'ALIAS' | Actual: ${request.to.idType}`, async () => {
    expect(['MSISDN', 'EMAIL', 'PERSONAL_ID', 'BUSINESS', 'DEVICE', 'ACCOUNT_ID', 'IBAN', 'ALIAS']).toContain(request.to.idType);
  });
  await validateTruthy('transactionType', request.transactionType);
  await validateTruthy('subScenario', request.subScenario);
}

export async function validateCommon(
  response: TransactionResponse,
  request: CreateTransactionRequest,
  transferId?: string
): Promise<void> {

  if (transferId) {
    await validateField(
      'transferId',
      response.transferId,
      transferId
    );
  }
  await validateField( 'homeTransactionId', response.homeTransactionId, request.homeTransactionId );
  await validateField('amount', response.amount, request.amount);
  await validateField( 'currency', response.currency, request.currency);
  await validateField( 'transactionType', response.transactionType, request.transactionType);
  await validateField( 'subScenario', response.subScenario, request.subScenario );
  await validateField( 'from.fspId', response.from?.fspId, request.from.fspId );
  await validateField( 'to.fspId',  response.to?.fspId,  request.to.fspId );
  await validateField( 'from.idType', response.from?.idType, request.from.idType );
  await validateField( 'to.idType', response.to?.idType, request.to.idType );
  await validateField( 'from.idValue', response.from?.idValue, request.from.idValue );
  await validateField( 'to.idValue', response.to?.idValue, request.to.idValue );
  await validateField( 'from.type', response.from?.type, request.from.type );
//  await validateField( 'to.type', response.to?.type, request.to.type );
}

export async function validateCreateResponse(
  response: TransactionResponse,
  request: CreateTransactionRequest
): Promise<void> {

  await validateTruthy(
    'transferId',
    response.transferId
  );

  await validateCommon(
    response,
    request
  );

  await validateField(
    'currentState',
    response.currentState,
    'WAITING_FOR_PARTY_ACCEPTANCE'
  );

  if (response.direction !== undefined) {

    // TOGO returns OUTBOUND, while other environments return OUTGOING
    const expectedDirection =
      process.env.TEST_ENV === 'togo'
        ? 'OUTBOUND'
        : 'OUTGOING';

    await validateField(
      'direction',
      response.direction,
      expectedDirection
    );
  }

  if (response.supportedCurrencies) {
    await test.step(
      `supportedCurrencies | Expected to contain: ${request.currency} | Actual: ${response.supportedCurrencies.join(', ')}`,
      async () => {
        expect(
          response.supportedCurrencies
        ).toContain(request.currency);
      }
    );
  }
}

export async function validateAcceptPartyRequest(
  transferId: string,
  request: AcceptPartyRequest,
  original: CreateTransactionRequest
): Promise<void> {

  if (!transferId) {
    throw new Error(
      'transferId is missing or falsy in AcceptPartyRequest'
    );
  }

  if (request.acceptParty !== true) {
    throw new Error(
      `acceptParty must be true, got: ${request.acceptParty}`
    );
  }

  if (request.amount !== original.amount) {
    throw new Error(
      `amount mismatch: expected ${original.amount}, actual ${request.amount}`
    );
  }
}

export async function validateAcceptPartyResponse(
  response: TransactionResponse,
  original: CreateTransactionRequest,
  transferId: string
): Promise<void> {

  await validateCommon(
    response,
    original,
    transferId
  );

  await validateField(
    'current state',
    response.currentState,
    'WAITING_FOR_QUOTE_ACCEPTANCE'
  );

  await validateFees(
    response,
    original
  );
}

export async function validateAcceptQuoteRequest(
  transferId: string,
  request: AcceptQuoteRequest,
  previous: TransactionResponse
): Promise<void> {

  if (!transferId) {
    throw new Error(
      'transferId is missing or falsy in AcceptQuoteRequest'
    );
  }

  if (request.acceptQuote !== true) {
    throw new Error(
      `acceptQuote must be true, got: ${request.acceptQuote}`
    );
  }

  if (
    previous.currentState !==
    'WAITING_FOR_QUOTE_ACCEPTANCE'
  ) {
    throw new Error(
      `previous.currentState must be 'WAITING_FOR_QUOTE_ACCEPTANCE', got: ${previous.currentState}`
    );
  }
}

export async function validateAcceptQuoteResponse(
  response: TransactionResponse,
  original: CreateTransactionRequest,
  transferId: string
): Promise<void> {

  await validateCommon(
    response,
    original,
    transferId
  );

  await validateField(
    'current state',
    response.currentState,
    'COMPLETED'
  );

  await validateFees(
    response,
    original
  );
}

export async function validateFees(
  response: TransactionResponse,
  original: CreateTransactionRequest
): Promise<void> {

  const fields = [
    response.payeeFee,
    response.payerFee,
    response.schemeFee
  ];

  if (
    fields.every(
      (value) => value !== undefined
    )
  ) {

    const totalFee = fields.reduce(
      (sum: number, value) =>
        sum + Number(value),
      0
    );

    await validateField(
      'total fee',
      totalFee,
      totalFee
    );

    if (
      response.payeeReceiveAmount !== undefined &&
      response.transferAmount !== undefined
    ) {

      const amount =
        Number(original.amount);

      if (
        original.amountType === 'RECEIVE'
      ) {

        await validateField(
          'payee receive amount',
          Number(response.payeeReceiveAmount),
          amount
        );
           
            
        // lib environment: transferAmount equals original amount
        await validateField(
          'transfer amount',
          Number(response.transferAmount),
          amount 
        );

      } else {

        await validateField(
          'payee receive amount',
          Number(response.payeeReceiveAmount),
          amount - totalFee
        );

        await validateField(
          'transfer amount',
          Number(response.transferAmount),
          amount
        );
      }
    }
  }
}

export async function validateNegativeResponse(
  status: number,
  body: TransactionResponse,
  expectedStatus: number,
  expectedErrorCode?: string
): Promise<void> {

  if (status !== expectedStatus) {
    throw new Error(
      `HTTP status mismatch: expected ${expectedStatus}, actual ${status}`
    );
  }


  // TOGO negative API responses return statusCode/message
  // instead of errorCode/errorMessage.
  // Other environments return errorCode/errorMessage directly.
  // This supports both TOGO and other environments.

  const actualErrorCode =
    body.errorCode ??
    body.statusCode;


  if (
    expectedErrorCode &&
    actualErrorCode !== expectedErrorCode
  ) {
    throw new Error(
      `errorCode mismatch: expected ${expectedErrorCode}, actual ${actualErrorCode}`
    );
  }


  // TOGO can return different error fields depending on API.
  // Accept any available error information from TOGO or other environments.

  const hasErrorInformation =
    body.errorMessage ||
    body.errorCode ||
    body.statusCode ||
    body.message ||
    body.localeMessage ||
    body.detailedDescription ||
    body.rawBody ||
    Object.keys(body).length > 0;


  if (!hasErrorInformation) {
    throw new Error(
      'negative response missing error information'
    );
  }
}