import fs from 'node:fs';
import path from 'node:path';

export interface WalletCredential {
  fspId: string;
  fspiopSource: string;
  privateKeyPath: string;
  privateKeyPem: string;
}

interface WalletConfigEntry {
  fspId: string;
  fspiopSource: string;
  privateKeyPath: string;
}

type WalletConfigFile = Record<string, WalletConfigEntry>;

export function loadWalletCredential(payerWallet: string): WalletCredential {
  const environment = process.env.TEST_ENV ?? 'gin';
  const configPath = path.resolve(process.cwd(), 'config', 'wallets', `${environment}-wallets.json`);

  if (!fs.existsSync(configPath)) {
    throw new Error(`Wallet configuration not found: ${configPath}`);
  }

  const walletConfig = JSON.parse(fs.readFileSync(configPath, 'utf8')) as WalletConfigFile;
  const entry = walletConfig[payerWallet];
  if (!entry) throw new Error(`No credential configured for payer wallet: ${payerWallet}`);

  const privateKeyPath = path.resolve(process.cwd(), entry.privateKeyPath);
  if (!fs.existsSync(privateKeyPath)) {
    throw new Error(`Private key not found for ${payerWallet}: ${privateKeyPath}`);
  }

  return {
    ...entry,
    privateKeyPem: fs.readFileSync(privateKeyPath, 'utf8').replace(/\\n/g, '\n')
  };
}
