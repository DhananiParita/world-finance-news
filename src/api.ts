import type {
  ExchangeVenue,
  FinanceCategory,
  FinanceHealth,
  FinanceNewsResponse,
  MarketResponse,
} from './types';

async function getJson<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }
  return response.json() as Promise<T>;
}

export function fetchFinanceNews(category: FinanceCategory, limit = 60): Promise<FinanceNewsResponse> {
  const params = new URLSearchParams({ category, limit: String(limit) });
  return getJson<FinanceNewsResponse>(`/api/finance/news?${params}`);
}

export function fetchMarketQuotes(symbols: string[]): Promise<MarketResponse> {
  const params = new URLSearchParams({ symbols: symbols.join(',') });
  return getJson<MarketResponse>(`/api/finance/markets?${params}`);
}

export async function fetchExchangeVenues(): Promise<ExchangeVenue[]> {
  const response = await getJson<{ exchanges: ExchangeVenue[] }>('/api/finance/exchanges');
  return response.exchanges;
}

export function fetchFinanceHealth(): Promise<FinanceHealth> {
  return getJson<FinanceHealth>('/api/finance/health');
}
