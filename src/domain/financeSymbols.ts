import type { ExchangeVenue, FinanceSymbol, MarketQuote } from '../types';

export const DEFAULT_SYMBOLS: FinanceSymbol[] = [
  { symbol: '^GSPC', name: 'S&P 500', display: 'S&P 500', group: 'indices' },
  { symbol: '^IXIC', name: 'Nasdaq Composite', display: 'Nasdaq', group: 'indices' },
  { symbol: '^DJI', name: 'Dow Jones Industrial Average', display: 'Dow', group: 'indices' },
  { symbol: '^VIX', name: 'Cboe Volatility Index', display: 'VIX', group: 'rates' },
  { symbol: '^FTSE', name: 'FTSE 100', display: 'FTSE 100', group: 'indices' },
  { symbol: '^GDAXI', name: 'DAX Performance Index', display: 'DAX', group: 'indices' },
  { symbol: '^N225', name: 'Nikkei 225', display: 'Nikkei', group: 'indices' },
  { symbol: '^HSI', name: 'Hang Seng Index', display: 'Hang Seng', group: 'indices' },
  { symbol: '^NSEI', name: 'Nifty 50', display: 'Nifty 50', group: 'indices' },
  { symbol: 'GC=F', name: 'Gold Futures', display: 'Gold', group: 'commodities' },
  { symbol: 'CL=F', name: 'WTI Crude Oil', display: 'WTI Crude', group: 'commodities' },
  { symbol: 'BZ=F', name: 'Brent Crude Oil', display: 'Brent', group: 'commodities' },
  { symbol: 'DX-Y.NYB', name: 'US Dollar Index', display: 'DXY', group: 'fx' },
  { symbol: 'BTC-USD', name: 'Bitcoin USD', display: 'BTC', group: 'crypto' },
  { symbol: 'ETH-USD', name: 'Ethereum USD', display: 'ETH', group: 'crypto' },
];

export const DEFAULT_SYMBOL_STRING = DEFAULT_SYMBOLS.map((item) => item.symbol).join(',');

export const FALLBACK_QUOTES: MarketQuote[] = [
  { symbol: '^GSPC', name: 'S&P 500', display: 'S&P 500', price: 6632.1, change: 22.4, changePercent: 0.34, currency: 'USD', marketState: 'fallback' },
  { symbol: '^IXIC', name: 'Nasdaq Composite', display: 'Nasdaq', price: 22615.8, change: 96.2, changePercent: 0.43, currency: 'USD', marketState: 'fallback' },
  { symbol: '^DJI', name: 'Dow Jones Industrial Average', display: 'Dow', price: 46214.3, change: -38.6, changePercent: -0.08, currency: 'USD', marketState: 'fallback' },
  { symbol: '^VIX', name: 'Cboe Volatility Index', display: 'VIX', price: 17.2, change: -0.6, changePercent: -3.28, currency: 'USD', marketState: 'fallback' },
  { symbol: '^FTSE', name: 'FTSE 100', display: 'FTSE 100', price: 8841.6, change: 31.8, changePercent: 0.36, currency: 'GBP', marketState: 'fallback' },
  { symbol: '^GDAXI', name: 'DAX Performance Index', display: 'DAX', price: 24120.4, change: -42.3, changePercent: -0.18, currency: 'EUR', marketState: 'fallback' },
  { symbol: '^N225', name: 'Nikkei 225', display: 'Nikkei', price: 40264.1, change: 212.5, changePercent: 0.53, currency: 'JPY', marketState: 'fallback' },
  { symbol: '^HSI', name: 'Hang Seng Index', display: 'Hang Seng', price: 23872.5, change: -78.2, changePercent: -0.33, currency: 'HKD', marketState: 'fallback' },
  { symbol: '^NSEI', name: 'Nifty 50', display: 'Nifty 50', price: 25236.9, change: 64.4, changePercent: 0.26, currency: 'INR', marketState: 'fallback' },
  { symbol: 'GC=F', name: 'Gold Futures', display: 'Gold', price: 3348.4, change: 18.2, changePercent: 0.55, currency: 'USD', marketState: 'fallback' },
  { symbol: 'CL=F', name: 'WTI Crude Oil', display: 'WTI Crude', price: 72.8, change: -0.5, changePercent: -0.68, currency: 'USD', marketState: 'fallback' },
  { symbol: 'BZ=F', name: 'Brent Crude Oil', display: 'Brent', price: 76.4, change: -0.3, changePercent: -0.39, currency: 'USD', marketState: 'fallback' },
  { symbol: 'DX-Y.NYB', name: 'US Dollar Index', display: 'DXY', price: 103.2, change: 0.18, changePercent: 0.17, currency: 'USD', marketState: 'fallback' },
  { symbol: 'BTC-USD', name: 'Bitcoin USD', display: 'BTC', price: 108420, change: 1415, changePercent: 1.32, currency: 'USD', marketState: 'fallback' },
  { symbol: 'ETH-USD', name: 'Ethereum USD', display: 'ETH', price: 3824, change: 64, changePercent: 1.7, currency: 'USD', marketState: 'fallback' },
];

export const EXCHANGE_VENUES: ExchangeVenue[] = [
  { id: 'nyse', name: 'New York Stock Exchange', shortName: 'NYSE', city: 'New York', country: 'US', lat: 40.7069, lon: -74.0113, tier: 'mega', marketCap: 28, timezone: 'America/New_York', tradingHours: '09:30-16:00 ET' },
  { id: 'nasdaq', name: 'Nasdaq', shortName: 'Nasdaq', city: 'New York', country: 'US', lat: 40.7568, lon: -73.986, tier: 'mega', marketCap: 24, timezone: 'America/New_York', tradingHours: '09:30-16:00 ET' },
  { id: 'sse', name: 'Shanghai Stock Exchange', shortName: 'SSE', city: 'Shanghai', country: 'CN', lat: 31.2333, lon: 121.4865, tier: 'mega', marketCap: 7.4, timezone: 'Asia/Shanghai', tradingHours: '09:30-15:00 CST' },
  { id: 'euronext', name: 'Euronext', shortName: 'Euronext', city: 'Amsterdam', country: 'NL', lat: 52.3465, lon: 4.879, tier: 'mega', marketCap: 7.2, timezone: 'Europe/Amsterdam', tradingHours: '09:00-17:30 CET' },
  { id: 'jpx', name: 'Japan Exchange Group', shortName: 'JPX/TSE', city: 'Tokyo', country: 'JP', lat: 35.6803, lon: 139.7717, tier: 'mega', marketCap: 6.5, timezone: 'Asia/Tokyo', tradingHours: '09:00-15:00 JST' },
  { id: 'hkex', name: 'Hong Kong Stock Exchange', shortName: 'HKEX', city: 'Hong Kong', country: 'HK', lat: 22.2832, lon: 114.1569, tier: 'major', marketCap: 4.5, timezone: 'Asia/Hong_Kong', tradingHours: '09:30-16:00 HKT' },
  { id: 'lse', name: 'London Stock Exchange', shortName: 'LSE', city: 'London', country: 'GB', lat: 51.5155, lon: -0.0922, tier: 'major', marketCap: 3.4, timezone: 'Europe/London', tradingHours: '08:00-16:30 GMT' },
  { id: 'nse-india', name: 'National Stock Exchange of India', shortName: 'NSE', city: 'Mumbai', country: 'IN', lat: 19.0557, lon: 72.8525, tier: 'major', marketCap: 3.6, timezone: 'Asia/Kolkata', tradingHours: '09:15-15:30 IST' },
  { id: 'tsx', name: 'Toronto Stock Exchange', shortName: 'TSX', city: 'Toronto', country: 'CA', lat: 43.6489, lon: -79.3818, tier: 'major', marketCap: 2.8, timezone: 'America/Toronto', tradingHours: '09:30-16:00 ET' },
  { id: 'asx', name: 'Australian Securities Exchange', shortName: 'ASX', city: 'Sydney', country: 'AU', lat: -33.8672, lon: 151.2067, tier: 'major', marketCap: 1.7, timezone: 'Australia/Sydney', tradingHours: '10:00-16:00 AEST' },
  { id: 'sgx', name: 'Singapore Exchange', shortName: 'SGX', city: 'Singapore', country: 'SG', lat: 1.2794, lon: 103.8498, tier: 'major', marketCap: 0.7, timezone: 'Asia/Singapore', tradingHours: '09:00-17:00 SGT' },
  { id: 'tadawul', name: 'Saudi Exchange', shortName: 'Tadawul', city: 'Riyadh', country: 'SA', lat: 24.7103, lon: 46.677, tier: 'emerging', marketCap: 2.9, timezone: 'Asia/Riyadh', tradingHours: '10:00-15:00 AST' },
  { id: 'b3', name: 'B3', shortName: 'B3', city: 'Sao Paulo', country: 'BR', lat: -23.5486, lon: -46.6341, tier: 'emerging', marketCap: 0.9, timezone: 'America/Sao_Paulo', tradingHours: '10:00-17:30 BRT' },
];

export function matchFallbackQuotes(symbols: string[]): MarketQuote[] {
  const wanted = new Set(symbols.map((symbol) => symbol.trim().toUpperCase()));
  return FALLBACK_QUOTES.filter((quote) => wanted.has(quote.symbol.toUpperCase()));
}
