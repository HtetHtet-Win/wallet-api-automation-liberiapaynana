# Wallet API Automation

Playwright + TypeScript API automation for data-driven wallet integrations.

## Capabilities

- Positive and negative test data
- Reusable request, response, transaction-continuity, and fee validations
- HTML and JUnit reports

## Setup

```bash
npm install
cp .env.example .env
```

Update `config/environments/sit.json` with the real base URL.

Add payer private keys, for example:

```text
secrets/sit/Wallet4.pem
secrets/sit/Wallet5.pem
```

Private keys are intentionally excluded from Git.

## Add a new wallet

1. Add the private key under `secrets/<environment>/`.
2. Register the wallet in `config/wallets/<environment>-wallets.json`.
3. Add a scenario in `data/positive/wallet-transfer.json`.
4. Add wallet-specific negative scenarios only when required.

No TypeScript code change is required.

## Run tests

```bash
npm run test:postsendmoney
npm run test:api2
npm run test:api3
npm run test:positive
npm run test:negative
npm run test:e2e
npm test
npm run report
```

## Negative-test rule

Positive tests validate that the request is business-valid before sending it. Negative tests intentionally send invalid business values and therefore validate only the expected error status/body.

Update sample error codes and statuses to match the actual API contract.
