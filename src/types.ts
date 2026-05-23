export type FinanceCategory =
  | 'all'
  | 'markets'
  | 'macro'
  | 'forex'
  | 'bonds'
  | 'commodities'
  | 'crypto'
  | 'centralbanks'
  | 'deals'
  | 'regulation'
  | 'fintech';

export interface FeedSource {
  name: string;
  url: string;
  category: Exclude<FinanceCategory, 'all'>;
}

export interface FeedStatus {
  source: string;
  category: string;
  ok: boolean;
  count: number;
  error?: string;
}

export interface FinanceNewsItem {
  id: string;
  title: string;
  source: string;
  category: string;
  link: string;
  publishedAt: string;
  summary: string;
  tickers: string[];
  impact: 'high' | 'medium' | 'low';
}

export interface FinanceNewsResponse {
  category: FinanceCategory;
  fetchedAt: string;
  items: FinanceNewsItem[];
  statuses: FeedStatus[];
  source: 'rss' | 'fallback';
}

export interface FinanceSymbol {
  symbol: string;
  name: string;
  display: string;
  group: 'indices' | 'rates' | 'commodities' | 'crypto' | 'equities' | 'fx';
}

export interface MarketQuote {
  symbol: string;
  name: string;
  display: string;
  price: number | null;
  change: number | null;
  changePercent: number | null;
  previousClose?: number | null;
  currency?: string;
  marketState?: string;
}

export interface MarketResponse {
  fetchedAt: string;
  source: 'yahoo-finance' | 'fallback';
  quotes: MarketQuote[];
  errors: string[];
}

export interface ExchangeVenue {
  id: string;
  name: string;
  shortName: string;
  city: string;
  country: string;
  lat: number;
  lon: number;
  tier: 'mega' | 'major' | 'emerging';
  marketCap?: number;
  timezone?: string;
  tradingHours?: string;
}

export interface FinanceHealth {
  app: string;
  extractedFrom: string[];
  endpoints: string[];
  feedCount: number;
  symbolCount: number;
  exchangeCount: number;
  generatedAt: string;
}
