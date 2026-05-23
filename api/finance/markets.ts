import { getMarketQuotes } from '../../src/server/financeApiPlugin';
import { handleOptions, rejectNonGet, requestUrl, sendJson } from '../../src/server/http';

export default async function handler(req: any, res: any) {
  if (handleOptions(req, res) || rejectNonGet(req, res)) return;

  try {
    sendJson(res, 200, await getMarketQuotes(requestUrl(req)));
  } catch (error) {
    sendJson(res, 500, { error: error instanceof Error ? error.message : 'Market quotes failed' });
  }
}
