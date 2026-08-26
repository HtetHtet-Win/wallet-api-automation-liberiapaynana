import fs from 'node:fs';
import path from 'node:path';

export interface EnvironmentConfig {
  environmentName: string;

  // Repair: Support a single baseUrl for existing environments
  baseUrl?: string;

  // Repair: Support wallet-specific base URLs for TOGO
  baseUrls?: Record<string, string>;

  requestTimeoutMs: number;
}

export function loadEnvironmentConfig(): EnvironmentConfig {
  const environment = process.env.TEST_ENV ?? 'gin';

  const configPath = path.resolve(
    process.cwd(),
    'config',
    'environments',
    `${environment}.json`
  );

  if (!fs.existsSync(configPath)) {
    throw new Error(`Environment configuration not found: ${configPath}`);
  }

  const config = JSON.parse(
    fs.readFileSync(configPath, 'utf8')
  ) as EnvironmentConfig;

  // Repair: Accept either a single baseUrl or wallet-specific baseUrls
  if (
    !config.baseUrl &&
    (!config.baseUrls || Object.keys(config.baseUrls).length === 0)
  ) {
    throw new Error(`baseUrl or baseUrls is missing in ${configPath}`);
  }

  return config;
}

// Repair: Select the correct base URL based on the payer wallet
export function getBaseUrlForWallet(
  config: EnvironmentConfig,
  wallet: string
): string {
  const baseUrl =
    config.baseUrls?.[wallet] ??
    config.baseUrl;

  if (!baseUrl) {
    throw new Error(`No base URL configured for wallet: ${wallet}`);
  }

  return baseUrl;
}