import { getHealth } from '../../src/server/financeApiPlugin';
import { handleOptions, rejectNonGet, sendJson } from '../../src/server/http';

export default async function handler(req: any, res: any) {
  if (handleOptions(req, res) || rejectNonGet(req, res)) return;

  sendJson(res, 200, getHealth());
}
