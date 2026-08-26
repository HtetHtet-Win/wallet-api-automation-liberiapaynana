# Request and Response Assertions Reference

## 1. Purpose

This document explains exactly what the current framework verifies for each request and response.

There are three kinds of checks:

1. **Request checks** — confirm the test is about to send correct business data.
2. **HTTP checks** — confirm the API returns the expected status code.
3. **Response checks** — confirm transaction data, state transitions, fees, and errors are correct.

## 2. Where assertions are implemented

Main validator file:

```text
api/validators/transaction-validator.ts
```

Test files call these validator functions from:

```text
tests/api/positive/
tests/api/negative/
tests/e2e/
```

## 3. API 1: POST `/sendmoney`

### Request function

```typescript
validateCreateRequest(request)
```

### Request assertions

| Field or rule | Current assertion | Why it is checked |
|---|---|---|
| `homeTransactionId` | Must be truthy | Each transaction needs a client-generated identifier. |
| `from.fspId` | Must be truthy | Sender FSP is mandatory. |
| `to.fspId` | Must be truthy | Receiver FSP is mandatory. |
| Sender vs receiver | Must not be equal | Prevents same-FSP flow in the current expected business rule. |
| `amount` | Numeric value must be greater than zero | Prevents zero or negative positive-flow amounts. |
| `currency` | Must be truthy | Currency is mandatory. |
| `amountType` | Must be `SEND` or `RECEIVE` | Restricts the request to supported amount types. |
| `transactionType` | Must be truthy | Transaction type is mandatory. |
| `subScenario` | Must be truthy | Sub-scenario is mandatory. |

### HTTP assertion

The positive API 1 test verifies:

```typescript
expect(result.status).toBe(200)
```

### Response function

```typescript
validateCreateResponse(response, request)
```

### Response assertions

| Field or rule | Current assertion | Why it is checked |
|---|---|---|
| `transferId` | Must be truthy | Confirms the platform created a transfer identifier. |
| `homeTransactionId` | Must equal request value | Confirms transaction continuity. |
| `amount` | Must equal request value | Confirms amount was not changed unexpectedly. |
| `currency` | Must equal request value | Confirms correct transaction currency. |
| `transactionType` | Must equal request value | Confirms correct business flow. |
| `subScenario` | Must equal request value | Confirms correct scenario classification. |
| `from.fspId` | Must equal sender FSP | Confirms the response belongs to the correct sender. |
| `to.fspId` | Must equal receiver FSP | Confirms the response belongs to the correct receiver. |
| `currentState` | Must equal `WAITING_FOR_PARTY_ACCEPTANCE` | Confirms the expected first workflow state. |
| `direction` | If present, must equal `OUTGOING` | Confirms direction for the payer-side transaction. |
| `supportedCurrencies` | If present, must contain request currency | Confirms the requested currency is supported. |

### Important note

In `api1-send-money.spec.ts`, `validateCommon()` is called separately and is also called inside `validateCreateResponse()`. The common assertions currently run twice. One call can be removed.

## 4. Common response assertions

Function:

```typescript
validateCommon(response, originalRequest, transferId?)
```

These checks are reused after API 1, API 2, and API 3.

| Assertion | Expected result |
|---|---|
| Response `transferId` | Equals original transfer ID when supplied |
| Response `homeTransactionId` | Equals original API 1 request value |
| Response `amount` | Equals original API 1 request amount |
| Response `currency` | Equals original API 1 request currency |
| Response `transactionType` | Equals original transaction type |
| Response `subScenario` | Equals original sub-scenario |
| Response sender FSP | Equals original sender FSP |
| Response receiver FSP | Equals original receiver FSP |

These assertions ensure API 2 and API 3 are still operating on the same transaction created by API 1.

## 5. API 2: PUT `/sendmoney/{transferId}` with `acceptParty=true`

### Request function

```typescript
validateAcceptPartyRequest(transferId, request, originalRequest)
```

### Request assertions

| Field or rule | Current assertion | Why it is checked |
|---|---|---|
| `transferId` | Must exist | API 2 must target the transaction created by API 1. |
| `acceptParty` | Must equal `true` | Positive flow must accept the discovered party. |
| `amount` | Must equal original API 1 amount | Prevents amount alteration between API calls. |

### HTTP assertion

The positive API 2 test verifies:

```typescript
expect(result.status).toBe(200)
```

### Response function

```typescript
validateAcceptPartyResponse(response, originalRequest, transferId)
```

### Response assertions

| Field or rule | Current assertion |
|---|---|
| Common transaction fields | Must match API 1 request and transfer ID |
| `currentState` | Must equal `WAITING_FOR_QUOTE_ACCEPTANCE` |
| Fee calculation | Validated when all relevant fee fields are present |

## 6. API 3: PUT `/sendmoney/{transferId}` with `acceptQuote=true`

### Request function

```typescript
validateAcceptQuoteRequest(transferId, request, previousResponse)
```

### Request assertions

| Field or rule | Current assertion | Why it is checked |
|---|---|---|
| `transferId` | Must exist | API 3 must target the same transaction. |
| `acceptQuote` | Must equal `true` | Positive flow must accept the quote. |
| Previous state | Must equal `WAITING_FOR_QUOTE_ACCEPTANCE` | Prevents API 3 from executing before API 2 completes. |

### HTTP assertion

The positive API 3 test verifies:

```typescript
expect(result.status).toBe(200)
```

### Response function

```typescript
validateAcceptQuoteResponse(response, originalRequest, transferId)
```

### Response assertions

| Field or rule | Current assertion |
|---|---|
| Common transaction fields | Must match API 1 request and transfer ID |
| `currentState` | Must equal `COMPLETED` |
| Fee calculation | Validated when all relevant fee fields are present |

## 7. Fee assertions

Function:

```typescript
validateFees(response, originalRequest)
```

The function runs only when these three fields are all present:

```text
payeeFee
payerFee
schemeFee
```

It calculates:

```text
totalFee = payeeFee + payerFee + schemeFee
```

It verifies `totalFee` is numeric.

When `payeeReceiveAmount` and `transferAmount` are also present, the following rules are checked.

### `amountType = RECEIVE`

| Field | Expected value |
|---|---|
| `payeeReceiveAmount` | Original requested amount |
| `transferAmount` | Original amount + total fee |

### `amountType = SEND`

| Field | Expected value |
|---|---|
| `payeeReceiveAmount` | Original amount − total fee |
| `transferAmount` | Original requested amount |

### Limitation

Because fee fields are optional in the current TypeScript model, missing fee fields do not fail the test. Confirm whether these fields are mandatory in the API contract. If mandatory, assert their presence explicitly.

## 8. Negative response assertions

Function:

```typescript
validateNegativeResponse(status, body, expectedStatus, expectedErrorCode?)
```

### Assertions

| Assertion | Expected result |
|---|---|
| HTTP status | Exactly equals `expectedStatus` from test data |
| Error code | Equals `expectedErrorCode` when one is provided |
| Error content | At least one of `errorMessage`, `errorCode`, or `rawBody` must exist |

### Why positive request validation is skipped

Negative tests intentionally send invalid business data. For example, an amount of `0` must reach the API so the API's error response can be tested. Calling `validateCreateRequest()` first would fail inside the test framework and prevent the request from reaching the API.

## 9. What the HTTP client currently verifies indirectly

`api/client/api-client.ts` builds every request using:

| Request part | Value |
|---|---|
| `Accept` | `application/json` |
| `Content-Type` | `application/json` |
| `Date` | Current UTC date string |
| `fspiop-source` | Loaded from sender wallet configuration |
| `Authorization` | JWT signed with sender private key |
| Request timeout | Loaded from environment configuration |

The framework creates these values, but it does not currently assert them before sending. Adding a header-builder unit test or explicit header validation would improve coverage.

## 10. Assertions recommended for future addition

### Request-level additions

- Validate full sender and receiver party objects: `idType`, `idValue`, and `type`.
- Validate UUID format of `homeTransactionId`.
- Validate currency against an approved list.
- Validate amount as a decimal string and supported precision.
- Validate maximum field lengths.
- Validate optional `note` length when present.
- Validate `fspiop-source` matches the actual signing wallet.
- Validate JWT algorithm and claims according to the API contract.

### Response-level additions

- Validate response JSON schema.
- Assert mandatory timestamps exist and are valid ISO timestamps.
- Assert mandatory fee fields exist.
- Assert numeric fields are finite and non-negative.
- Assert complete `from` and `to` party details, not only `fspId`.
- Assert response content type is JSON.
- Assert no unexpected error fields appear in successful responses.
- Assert state-transition timestamps are chronological.
- Assert duplicate API 2 or API 3 calls return the documented idempotency behavior.

### Negative-response additions

- Validate documented error-message content or schema.
- Validate correlation or transfer identifier in error responses when required.
- Validate no transaction state advances after a rejected request.
- Add authentication negatives: missing token, wrong private key, wrong source, malformed JWT.

## 11. Assertion coverage summary

| Area | Current status |
|---|---|
| Positive API 1 request business validation | Covered |
| Positive API 2 request validation | Covered |
| Positive API 3 request/state validation | Covered |
| HTTP success status | Covered |
| Transaction continuity across APIs | Covered |
| Expected workflow states | Covered |
| Conditional fee calculation | Covered |
| Negative status and error code | Covered |
| Full JSON schema validation | Not covered |
| Response headers/content type | Not covered |
| Authentication-negative assertions | Not covered |
| Mandatory fee presence | Not covered because fields are optional |
| Full party-object comparison | Partially covered; only FSP IDs |
