export function sendJson(res: any, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=30, s-maxage=120, stale-while-revalidate=300');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify(data));
}

export function handleOptions(req: any, res: any): boolean {
  if (req.method !== 'OPTIONS') return false;
  res.statusCode = 204;
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.end();
  return true;
}

export function rejectNonGet(req: any, res: any): boolean {
  if (req.method === 'GET') return false;
  sendJson(res, 405, { error: 'Method not allowed' });
  return true;
}

export function requestUrl(req: any): URL {
  return new URL(req.url ?? '/', `https://${req.headers?.host ?? 'localhost'}`);
}
