export function logRequest(name: string, method: string, url: string, body: unknown): void {
  console.log(`\n[${name}] ${method} ${url}`);
  console.log(JSON.stringify(body, null, 2));
}

export function logResponse(status: number, body: unknown): void {
  console.log(`[Response] status=${status}`);
  console.log(JSON.stringify(body, null, 2));
}
