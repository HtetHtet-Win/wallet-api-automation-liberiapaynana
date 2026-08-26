import { importPKCS8, SignJWT } from 'jose';

export async function signRequestBody(body: string | unknown, privateKeyPem: string): Promise<string> {
  const key = await importPKCS8(privateKeyPem, 'RS256');
  const claims = typeof body === 'string' ? JSON.parse(body) as Record<string, unknown> : body as Record<string, unknown>;

  return new SignJWT(claims)
    .setProtectedHeader({ alg: 'RS256', typ: 'JWT' })
    .sign(key);
}
