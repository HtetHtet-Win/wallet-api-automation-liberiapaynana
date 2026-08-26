import fs from 'node:fs';
import path from 'node:path';

export function loadTestData<T>(subfolder: 'positive' | 'negative', filename: string): T {
  const env = process.env.TEST_ENV ?? 'gin';
  const envPath = path.resolve(process.cwd(), 'data', subfolder, env, filename);
  const defaultPath = path.resolve(process.cwd(), 'data', subfolder, filename);

  const filePath = fs.existsSync(envPath) ? envPath : defaultPath;
  if (!fs.existsSync(filePath)) {
    throw new Error(`Test data not found: ${filePath}`);
  }
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as T;
}
