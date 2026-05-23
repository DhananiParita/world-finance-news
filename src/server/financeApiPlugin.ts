import type { IncomingMessage, ServerResponse } from 'node:http';
import { XMLParser } from 'fast-xml-parser';
import type { Plugin } from 'vite';
import { FINANCE_CATEGORIES, getFeedCount, getFeedsForCategory } from '../domain/financeFeeds';
import { DEFAULT_SYMBOLS, EXCHANGE_VENUES, FALLBACK_QUOTES, matchFallbackQuotes } from '../domain/financeSymbols';
import type {
  FeedSource,
  FeedStatus,
  FinanceCategory,
  FinanceHealth,
  FinanceNewsItem,
  FinanceNewsResponse,
  MarketQuote,
  MarketResponse,
} from '../types';

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '',
  trimValues: true,
});

const REQUEST_HEADERS = {
  'User-Agent': 'WorldFinanceNews/0.1 (+local-dev)',
  Accept: 'application/rss+xml, application/xml, text/xml, application/json, */*',
};

const FALLBACK_NEWS: FinanceNewsItem[] = [
  {
    id: 'fallback-markets',
    title: 'Global equities hold steady as investors weigh rates, earnings, and commodity prices',
    source: 'Fallback Wire',
    category: 'markets',
    link: 'https://finance.yahoo.com/',
    publishedAt: new Date().toISOString(),
    summary: 'Fallback item shown when local RSS sources are unavailable.',
    tickers: ['SPY', 'QQQ'],
    impact: 'medium',
  },
  {
    id: 'fallback-centralbanks',
    title: 'Central bank policy expectations remain the main cross-asset driver',
    source: 'Fallback Wire',
    category: 'centralbanks',
    link: 'https://www.federalreserve.gov/',
    publishedAt: new Date().toISOString(),
    summary: 'Rate expectations, inflation data, and credit conditions remain key macro inputs.',
    tickers: ['DXY'],
    impact: 'high',
  },
  {
    id: 'fallback-crypto',
    title: 'Crypto markets track global liquidity and risk appetite',
    source: 'Fallback Wire',
    category: 'crypto',
    link: 'https://www.coindesk.com/',
    publishedAt: new Date().toISOString(),
    summary: 'Digital assets are included as part of the finance-domain extraction.',
    tickers: ['BTC', 'ETH'],
    impact: 'low',
  },
];

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.end(JSON.stringify(data));
}

function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function textFrom(value: unknown): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return String(value);
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    return textFrom(record['#text'] ?? record.__cdata ?? record.href ?? '');
  }
  return '';
}

function stripHtml(value: string): string {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstLink(entry: Record<string, unknown>): string {
  const link = entry.link;
  if (Array.isArray(link)) {
    return textFrom(link[0]);
  }
  return textFrom(link);
}

function normalizeTitle(title: string): string {
  return title.toLowerCase().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ').trim();
}

function inferImpact(title: string, summary: string): FinanceNewsItem['impact'] {
  const text = `${title} ${summary}`.toLowerCase();
  if (/(crash|plunge|default|bankrupt|contagion|emergency|surge|war|sanction|rate hike|rate cut|cpi|inflation)/.test(text)) {
    return 'high';
  }
  if (/(earnings|fed|ecb|bond|treasury|oil|gold|ipo|merger|acquisition|sec|crypto|bitcoin)/.test(text)) {
    return 'medium';
  }
  return 'low';
}

function extractTickers(title: string): string[] {
  const stop = new Set(['THE', 'AND', 'FOR', 'WITH', 'FROM', 'THIS', 'THAT', 'FED', 'SEC', 'CEO', 'CFO', 'GDP', 'CPI', 'ECB']);
  const matches = title.match(/\b[A-Z]{2,5}\b/g) ?? [];
  return [...new Set(matches.filter((item) => !stop.has(item)))].slice(0, 5);
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: REQUEST_HEADERS,
      redirect: 'follow',
    });
  } finally {
    clearTimeout(timer);
  }
}

function rssItemsFromParsed(parsed: unknown): Array<Record<string, unknown>> {
  const doc = parsed as Record<string, unknown>;
  const rss = doc.rss as Record<string, unknown> | undefined;
  const channel = rss?.channel as Record<string, unknown> | undefined;
  if (channel?.item) return asArray(channel.item as Record<string, unknown> | Record<string, unknown>[]);

  const feed = doc.feed as Record<string, unknown> | undefined;
  if (feed?.entry) return asArray(feed.entry as Record<string, unknown> | Record<string, unknown>[]);

  return [];
}

function normalizeFeedItem(feed: FeedSource, entry: Record<string, unknown>, index: number): FinanceNewsItem {
  const rawTitle = stripHtml(textFrom(entry.title));
  const title = rawTitle || `${feed.name} item`;
  const link = firstLink(entry);
  const summary = stripHtml(
    textFrom(entry.description ?? entry.summary ?? entry.content ?? entry['content:encoded'] ?? ''),
  ).slice(0, 280);
  const publishedAt = textFrom(entry.pubDate ?? entry.published ?? entry.updated ?? entry['dc:date']) || new Date().toISOString();
  const stableKey = link || `${feed.name}:${title}:${index}`;

  return {
    id: Buffer.from(stableKey).toString('base64url').slice(0, 24),
    title,
    source: feed.name,
    category: feed.category,
    link,
    publishedAt: new Date(publishedAt).toString() === 'Invalid Date' ? new Date().toISOString() : new Date(publishedAt).toISOString(),
    summary,
    tickers: extractTickers(title),
    impact: inferImpact(title, summary),
  };
}

async function fetchFeed(feed: FeedSource): Promise<{ items: FinanceNewsItem[]; status: FeedStatus }> {
  try {
    const response = await fetchWithTimeout(feed.url, feed.url.includes('news.google.com') ? 9000 : 6500);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const xml = await response.text();
    const parsed = parser.parse(xml);
    const items = rssItemsFromParsed(parsed)
      .slice(0, 16)
      .map((entry, index) => normalizeFeedItem(feed, entry, index))
      .filter((item) => item.title.length > 0);

    return {
      items,
      status: { source: feed.name, category: feed.category, ok: true, count: items.length },
    };
  } catch (error) {
    return {
      items: [],
      status: {
        source: feed.name,
        category: feed.category,
        ok: false,
        count: 0,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
    };
  }
}

function dedupeNews(items: FinanceNewsItem[]): FinanceNewsItem[] {
  const seen = new Set<string>();
  const out: FinanceNewsItem[] = [];
  for (const item of items) {
    const key = item.link || normalizeTitle(item.title);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out.sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

export async function getNews(url: URL): Promise<FinanceNewsResponse> {
  const rawCategory = url.searchParams.get('category') ?? 'all';
  const category = (rawCategory === 'all' || FINANCE_CATEGORIES.includes(rawCategory as Exclude<FinanceCategory, 'all'>))
    ? rawCategory as FinanceCategory
    : 'all';
  const limit = Math.max(5, Math.min(120, Number(url.searchParams.get('limit') ?? 60)));
  const feeds = getFeedsForCategory(category);
  const results = await Promise.all(feeds.map(fetchFeed));
  const statuses = results.map((result) => result.status);
  const items = dedupeNews(results.flatMap((result) => result.items)).slice(0, limit);

  return {
    category,
    fetchedAt: new Date().toISOString(),
    items: items.length > 0 ? items : FALLBACK_NEWS,
    statuses,
    source: items.length > 0 ? 'rss' : 'fallback',
  };
}

function symbolMeta(symbol: string): { name: string; display: string } {
  const normalized = symbol.trim().toUpperCase();
  const found = DEFAULT_SYMBOLS.find((item) => item.symbol.toUpperCase() === normalized);
  return {
    name: found?.name ?? symbol,
    display: found?.display ?? symbol,
  };
}

function parseSymbols(url: URL): string[] {
  const raw = url.searchParams.get('symbols');
  const symbols = raw ? raw.split(',') : DEFAULT_SYMBOLS.map((item) => item.symbol);
  return [...new Set(symbols.map((symbol) => symbol.trim()).filter(Boolean))].slice(0, 40);
}

function quoteFromYahoo(raw: Record<string, unknown>): MarketQuote {
  const symbol = textFrom(raw.symbol);
  const meta = symbolMeta(symbol);
  const price = Number(raw.regularMarketPrice ?? raw.postMarketPrice ?? raw.preMarketPrice ?? 0);
  const change = Number(raw.regularMarketChange ?? 0);
  const changePercent = Number(raw.regularMarketChangePercent ?? 0);

  return {
    symbol,
    name: textFrom(raw.shortName ?? raw.longName ?? meta.name),
    display: meta.display,
    price: Number.isFinite(price) && price !== 0 ? price : null,
    change: Number.isFinite(change) ? change : null,
    changePercent: Number.isFinite(changePercent) ? changePercent : null,
    previousClose: Number(raw.regularMarketPreviousClose ?? 0) || null,
    currency: textFrom(raw.currency),
    marketState: textFrom(raw.marketState),
  };
}

async function quoteFromYahooChart(symbol: string): Promise<MarketQuote | null> {
  const chartUrl = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1d&interval=5m`;
  const response = await fetchWithTimeout(chartUrl, 6500);
  if (!response.ok) throw new Error(`Yahoo chart ${symbol} HTTP ${response.status}`);

  const payload = await response.json() as {
    chart?: {
      result?: Array<{
        meta?: Record<string, unknown>;
        indicators?: {
          quote?: Array<{ close?: Array<number | null> }>;
        };
      }>;
      error?: unknown;
    };
  };
  const result = payload.chart?.result?.[0];
  if (!result) return null;

  const meta = result.meta ?? {};
  const metaPrice = Number(meta.regularMarketPrice ?? 0);
  const closes = result.indicators?.quote?.[0]?.close?.filter((value): value is number => typeof value === 'number' && Number.isFinite(value)) ?? [];
  const price = metaPrice || closes.at(-1) || 0;
  const previousClose = Number(meta.chartPreviousClose ?? meta.previousClose ?? 0);
  const change = previousClose ? price - previousClose : 0;
  const changePercent = previousClose ? (change / previousClose) * 100 : 0;
  const metaInfo = symbolMeta(symbol);

  return {
    symbol,
    name: textFrom(meta.longName ?? meta.shortName ?? metaInfo.name),
    display: metaInfo.display,
    price: price || null,
    change: Number.isFinite(change) ? change : null,
    changePercent: Number.isFinite(changePercent) ? changePercent : null,
    previousClose: previousClose || null,
    currency: textFrom(meta.currency),
    marketState: textFrom(meta.marketState),
  };
}

async function getChartQuotes(symbols: string[]): Promise<MarketQuote[]> {
  const settled = await Promise.allSettled(symbols.map((symbol) => quoteFromYahooChart(symbol)));
  return settled
    .flatMap((result) => result.status === 'fulfilled' && result.value ? [result.value] : [])
    .filter((quote) => quote.price != null);
}

export async function getMarketQuotes(url: URL): Promise<MarketResponse> {
  const symbols = parseSymbols(url);
  const yahooUrl = `https://query1.finance.yahoo.com/v7/finance/quote?symbols=${encodeURIComponent(symbols.join(','))}`;
  const errors: string[] = [];

  try {
    const response = await fetchWithTimeout(yahooUrl, 7000);
    if (!response.ok) throw new Error(`Yahoo HTTP ${response.status}`);
    const payload = await response.json() as {
      quoteResponse?: {
        result?: Array<Record<string, unknown>>;
      };
    };
    const quotes = (payload.quoteResponse?.result ?? []).map(quoteFromYahoo).filter((quote) => quote.symbol);
    if (quotes.length === 0) throw new Error('Yahoo returned no quotes');

    return {
      fetchedAt: new Date().toISOString(),
      source: 'yahoo-finance',
      quotes,
      errors,
    };
  } catch (error) {
    errors.push(error instanceof Error ? error.message : 'Unknown market data error');

    try {
      const chartQuotes = await getChartQuotes(symbols);
      if (chartQuotes.length > 0) {
        return {
          fetchedAt: new Date().toISOString(),
          source: 'yahoo-finance',
          quotes: chartQuotes,
          errors,
        };
      }
    } catch (chartError) {
      errors.push(chartError instanceof Error ? chartError.message : 'Unknown chart data error');
    }

    const fallback = matchFallbackQuotes(symbols);
    return {
      fetchedAt: new Date().toISOString(),
      source: 'fallback',
      quotes: fallback.length > 0 ? fallback : FALLBACK_QUOTES,
      errors,
    };
  }
}

export function getHealth(): FinanceHealth {
  return {
    app: 'world-finance-news',
    extractedFrom: [
      'src/config/variants/finance.ts',
      'src/services/market/index.ts',
      'server/worldmonitor/market/v1',
      'server/worldmonitor/news/v1/_feeds.ts',
      'api/rss-proxy.js',
    ],
    endpoints: [
      '/api/finance/markets',
      '/api/finance/news',
      '/api/finance/exchanges',
      '/api/finance/health',
    ],
    feedCount: getFeedCount(),
    symbolCount: DEFAULT_SYMBOLS.length,
    exchangeCount: EXCHANGE_VENUES.length,
    generatedAt: new Date().toISOString(),
  };
}

async function routeFinanceApi(req: IncomingMessage, res: ServerResponse): Promise<boolean> {
  if (!req.url?.startsWith('/api/finance')) return false;
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.end();
    return true;
  }
  if (req.method !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return true;
  }

  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/finance/news') {
    sendJson(res, 200, await getNews(url));
    return true;
  }

  if (url.pathname === '/api/finance/markets') {
    sendJson(res, 200, await getMarketQuotes(url));
    return true;
  }

  if (url.pathname === '/api/finance/exchanges') {
    sendJson(res, 200, { fetchedAt: new Date().toISOString(), exchanges: EXCHANGE_VENUES });
    return true;
  }

  if (url.pathname === '/api/finance/health') {
    sendJson(res, 200, getHealth());
    return true;
  }

  sendJson(res, 404, { error: 'Finance API route not found' });
  return true;
}

export function financeApiPlugin(): Plugin {
  return {
    name: 'world-finance-news-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const handled = await routeFinanceApi(req, res);
          if (!handled) next();
        } catch (error) {
          sendJson(res, 500, {
            error: error instanceof Error ? error.message : 'Unknown finance API error',
          });
        }
      });
    },
  };
}
