import type { FeedSource, FinanceCategory } from '../types';

const gn = (query: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`;

export const FINANCE_FEEDS: Record<Exclude<FinanceCategory, 'all'>, FeedSource[]> = {
  markets: [
    { category: 'markets', name: 'CNBC Markets', url: 'https://www.cnbc.com/id/100003114/device/rss/rss.html' },
    { category: 'markets', name: 'Yahoo Finance', url: 'https://finance.yahoo.com/rss/topstories' },
    { category: 'markets', name: 'MarketWatch', url: gn('site:marketwatch.com markets when:1d') },
    { category: 'markets', name: 'Reuters Markets', url: gn('site:reuters.com markets stocks when:1d') },
    { category: 'markets', name: 'Bloomberg Markets', url: gn('site:bloomberg.com markets when:1d') },
  ],
  macro: [
    { category: 'macro', name: 'Economic Data', url: gn('(CPI OR inflation OR GDP OR "jobs report" OR PMI) when:2d') },
    { category: 'macro', name: 'Global Economy', url: gn('global economy recession growth markets when:2d') },
    { category: 'macro', name: 'Trade And Tariffs', url: gn('(tariff OR trade deficit OR sanctions) markets when:2d') },
  ],
  forex: [
    { category: 'forex', name: 'FX Markets', url: gn('("forex" OR "currency" OR "FX market") trading when:1d') },
    { category: 'forex', name: 'Dollar Watch', url: gn('("dollar index" OR DXY OR "US dollar" OR "euro dollar") when:2d') },
    { category: 'forex', name: 'ECB FX Rates', url: 'https://www.ecb.europa.eu/rss/fxref-usd.html' },
  ],
  bonds: [
    { category: 'bonds', name: 'Bond Market', url: gn('("bond market" OR "treasury yields" OR "fixed income") when:2d') },
    { category: 'bonds', name: 'Treasury Watch', url: gn('("US Treasury" OR "10-year yield" OR "2-year yield") when:2d') },
    { category: 'bonds', name: 'Credit Spreads', url: gn('("corporate bond" OR "high yield" OR "credit spread") when:3d') },
  ],
  commodities: [
    { category: 'commodities', name: 'Oil And Gas', url: gn('(oil price OR OPEC OR "natural gas" OR WTI OR Brent) when:1d') },
    { category: 'commodities', name: 'Gold And Metals', url: gn('(gold price OR copper OR silver OR "precious metals") when:2d') },
    { category: 'commodities', name: 'Agriculture', url: gn('(wheat OR corn OR soybeans OR coffee OR sugar) price commodity when:3d') },
  ],
  crypto: [
    { category: 'crypto', name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/' },
    { category: 'crypto', name: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
    { category: 'crypto', name: 'Crypto Markets', url: gn('(bitcoin OR ethereum OR crypto OR "digital assets") markets when:1d') },
    { category: 'crypto', name: 'DeFi News', url: gn('(DeFi OR "decentralized finance" OR DEX OR stablecoin) when:3d') },
  ],
  centralbanks: [
    { category: 'centralbanks', name: 'Federal Reserve', url: 'https://www.federalreserve.gov/feeds/press_all.xml' },
    { category: 'centralbanks', name: 'ECB Watch', url: gn('("European Central Bank" OR ECB OR Lagarde) monetary policy when:3d') },
    { category: 'centralbanks', name: 'BoJ Watch', url: gn('("Bank of Japan" OR BoJ) monetary policy when:3d') },
    { category: 'centralbanks', name: 'Global Central Banks', url: gn('("rate hike" OR "rate cut" OR "interest rate decision") central bank when:3d') },
  ],
  deals: [
    { category: 'deals', name: 'IPO News', url: gn('(IPO OR "initial public offering" OR SPAC OR "direct listing") when:3d') },
    { category: 'deals', name: 'Earnings Reports', url: gn('("earnings report" OR "quarterly earnings" OR "revenue beat") when:2d') },
    { category: 'deals', name: 'M And A News', url: gn('("merger" OR acquisition OR takeover OR buyout) billion when:3d') },
  ],
  regulation: [
    { category: 'regulation', name: 'SEC', url: 'https://www.sec.gov/news/pressreleases.rss' },
    { category: 'regulation', name: 'Financial Regulation', url: gn('(SEC OR CFTC OR FINRA OR FCA) regulation enforcement when:3d') },
    { category: 'regulation', name: 'Crypto Regulation', url: gn('(crypto regulation OR "digital asset" regulation OR stablecoin regulation) when:7d') },
  ],
  fintech: [
    { category: 'fintech', name: 'Fintech News', url: gn('(fintech OR "payment technology" OR neobank OR "digital banking") when:3d') },
    { category: 'fintech', name: 'Trading Tech', url: gn('("algorithmic trading" OR "trading platform" OR "quantitative finance") when:7d') },
    { category: 'fintech', name: 'Blockchain Finance', url: gn('("blockchain finance" OR tokenization OR CBDC) when:7d') },
  ],
};

export const FINANCE_CATEGORIES = Object.keys(FINANCE_FEEDS) as Array<Exclude<FinanceCategory, 'all'>>;

export function getFeedsForCategory(category: FinanceCategory): FeedSource[] {
  if (category !== 'all') return FINANCE_FEEDS[category] ?? [];

  return FINANCE_CATEGORIES.flatMap((key) => FINANCE_FEEDS[key].slice(0, 2));
}

export function getFeedCount(): number {
  return FINANCE_CATEGORIES.reduce((total, key) => total + FINANCE_FEEDS[key].length, 0);
}
