export interface Party {
  fspId: string;
  idType: string;
  idValue: string;
  type: string;
  firstName: string;
  lastName: string;
}

export interface WalletTransferData {
  name: string;
  homeTransactionId: string;
  sourceWallet: Party;
  destinationWallet: Party;
  amount: string;
  currency: string;
  amountType: 'SEND' | 'RECEIVE';
  transactionType: string;
  subScenario: string;
  note?: string;
  removeFields?: string[];

}

export interface CreateTransactionRequest {
  homeTransactionId: string;
  from: Party;
  to: Party;
  amount: string;
  currency: string;
  amountType: 'SEND' | 'RECEIVE';
  transactionType: string;
  subScenario: string;
  note?: string;
}

export interface AcceptPartyRequest {
  acceptParty: boolean;
  amount: string;
}

export interface AcceptQuoteRequest {
  acceptQuote: boolean;
}

export interface TransactionResponse extends Partial<CreateTransactionRequest> {

  transferId: string;
  currentState: string;

  direction?: string;
  initiatedTimestamp?: string;
  supportedCurrencies?: string[];

  payeeFee?: string | number;
  payerFee?: string | number;
  schemeFee?: string | number;
  payeeReceiveAmount?: string | number;
  transferAmount?: string | number;


  // Normal environment error response
  errorCode?: string;
  errorMessage?: string;


  // TOGO negative API responses return
  // statusCode/message/detailedDescription
  // instead of errorCode/errorMessage
  statusCode?: string;
  message?: string;
  localeMessage?: string;
  detailedDescription?: string;


  [key: string]: unknown;
}

export interface ApiResult<T> {
  status: number;
  body: T;
}