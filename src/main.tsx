import { render } from 'preact';
import { useEffect, useMemo, useState } from 'preact/hooks';
import { fetchExchangeVenues, fetchFinanceHealth, fetchFinanceNews, fetchMarketQuotes } from './api';
import { DEFAULT_SYMBOLS } from './domain/financeSymbols';
import type {
  ExchangeVenue,
  FeedStatus,
  FinanceCategory,
  FinanceHealth,
  FinanceNewsItem,
  MarketQuote,
} from './types';
import './styles.css';

const CATEGORIES: Array<{ key: FinanceCategory; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'markets', label: 'Markets' },
  { key: 'macro', label: 'Macro' },
  { key: 'forex', label: 'FX' },
  { key: 'bonds', label: 'Bonds' },
  { key: 'commodities', label: 'Commodities' },
  { key: 'crypto', label: 'Crypto' },
  { key: 'centralbanks', label: 'Central Banks' },
  { key: 'deals', label: 'Deals' },
  { key: 'regulation', label: 'Regulation' },
  { key: 'fintech', label: 'Fintech' },
];

const STORAGE_KEY = 'wfn-watchlist-v1';

function formatPrice(value: number | null, currency?: string): string {
  if (value == null || Number.isNaN(value)) return 'n/a';
  const compact = Math.abs(value) >= 10000;
  return new Intl.NumberFormat('en-US', {
    maximumFractionDigits: value < 100 ? 2 : 1,
    notation: compact ? 'compact' : 'standard',
    style: currency && value < 1000 && currency !== 'USD' ? 'currency' : 'decimal',
    currency: currency && value < 1000 && currency !== 'USD' ? currency : undefined,
  }).format(value);
}

function formatChange(value: number | null): string {
  if (value == null || Number.isNaN(value)) return '0.00%';
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(2)}%`;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - Date.parse(iso);
  if (!Number.isFinite(diff) || diff < 0) return 'now';
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'now';
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.floor(hours / 24)}d`;
}

function loadWatchlist(): string[] {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === 'string').slice(0, 20);
  } catch {
    return [];
  }
}

function saveWatchlist(symbols: string[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(symbols));
}

function Header({
  lastUpdated,
  isLoading,
  health,
  onRefresh,
}: {
  lastUpdated: string | null;
  isLoading: boolean;
  health: FinanceHealth | null;
  onRefresh: () => void;
}) {
  return (
    <header className="app-header">
      <div>
        <p className="eyebrow">Standalone finance domain</p>
        <h1>World Finance News</h1>
      </div>
      <div className="header-actions">
        <div className="metric">
          <span>Feeds</span>
          <strong>{health?.feedCount ?? '--'}</strong>
        </div>
        <div className="metric">
          <span>Updated</span>
          <strong>{lastUpdated ? timeAgo(lastUpdated) : '--'}</strong>
        </div>
        <button type="button" onClick={onRefresh} disabled={isLoading}>
          {isLoading ? 'Refreshing' : 'Refresh'}
        </button>
      </div>
    </header>
  );
}

function MarketStrip({ quotes, source }: { quotes: MarketQuote[]; source: string }) {
  return (
    <section className="market-strip" aria-label="Market quotes">
      {quotes.slice(0, 10).map((quote) => {
        const positive = (quote.changePercent ?? 0) >= 0;
        return (
          <article className="quote-tile" key={quote.symbol}>
            <div>
              <span>{quote.display}</span>
              <small>{quote.symbol}</small>
            </div>
            <strong>{formatPrice(quote.price, quote.currency)}</strong>
            <em className={positive ? 'up' : 'down'}>{formatChange(quote.changePercent)}</em>
          </article>
        );
      })}
      <div className="source-chip">{source}</div>
    </section>
  );
}

function CategoryTabs({
  active,
  onSelect,
}: {
  active: FinanceCategory;
  onSelect: (category: FinanceCategory) => void;
}) {
  return (
    <nav className="tabs" aria-label="Finance categories">
      {CATEGORIES.map((category) => (
        <button
          type="button"
          className={active === category.key ? 'active' : ''}
          onClick={() => onSelect(category.key)}
          key={category.key}
        >
          {category.label}
        </button>
      ))}
    </nav>
  );
}

function NewsStream({
  items,
  query,
  onQuery,
}: {
  items: FinanceNewsItem[];
  query: string;
  onQuery: (value: string) => void;
}) {
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((item) =>
      `${item.title} ${item.summary} ${item.source} ${item.tickers.join(' ')}`.toLowerCase().includes(needle),
    );
  }, [items, query]);

  return (
    <section className="panel news-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Live feed</p>
          <h2>Finance headlines</h2>
        </div>
        <input
          type="search"
          value={query}
          onInput={(event) => onQuery((event.currentTarget as HTMLInputElement).value)}
          placeholder="Filter"
          aria-label="Filter finance headlines"
        />
      </div>
      <div className="news-list">
        {filtered.map((item) => (
          <a className="news-row" href={item.link || '#'} target="_blank" rel="noreferrer" key={item.id}>
            <div className={`impact ${item.impact}`}>{item.impact}</div>
            <div className="headline-body">
              <h3>{item.title}</h3>
              <p>{item.summary || item.source}</p>
              <div className="meta-line">
                <span>{item.source}</span>
                <span>{item.category}</span>
                <span>{timeAgo(item.publishedAt)}</span>
                {item.tickers.map((ticker) => (
                  <span className="ticker" key={`${item.id}-${ticker}`}>{ticker}</span>
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

function Watchlist({
  customSymbols,
  onAdd,
  onRemove,
}: {
  customSymbols: string[];
  onAdd: (symbol: string) => void;
  onRemove: (symbol: string) => void;
}) {
  const [value, setValue] = useState('');

  return (
    <section className="panel watchlist-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Personal tape</p>
          <h2>Watchlist</h2>
        </div>
      </div>
      <form
        className="watch-form"
        onSubmit={(event) => {
          event.preventDefault();
          onAdd(value);
          setValue('');
        }}
      >
        <input
          value={value}
          onInput={(event) => setValue((event.currentTarget as HTMLInputElement).value.toUpperCase())}
          placeholder="Ticker"
          aria-label="Ticker symbol"
        />
        <button type="submit">Add</button>
      </form>
      <div className="watch-tags">
        {customSymbols.length === 0 ? <span className="muted">No custom symbols</span> : null}
        {customSymbols.map((symbol) => (
          <button type="button" onClick={() => onRemove(symbol)} key={symbol}>
            {symbol}
          </button>
        ))}
      </div>
    </section>
  );
}

function VenueMap({ venues }: { venues: ExchangeVenue[] }) {
  return (
    <section className="panel map-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Market centers</p>
          <h2>Global venue pulse</h2>
        </div>
      </div>
      <div className="world-stage">
        {venues.map((venue) => {
          const left = ((venue.lon + 180) / 360) * 100;
          const top = ((90 - venue.lat) / 180) * 100;
          return (
            <span
              className={`venue-dot ${venue.tier}`}
              style={{ left: `${left}%`, top: `${top}%` }}
              title={`${venue.shortName} - ${venue.city}`}
              key={venue.id}
            />
          );
        })}
      </div>
      <div className="venue-list">
        {venues.slice(0, 7).map((venue) => (
          <div className="venue-row" key={venue.id}>
            <strong>{venue.shortName}</strong>
            <span>{venue.city}</span>
            <em>{venue.tradingHours ?? 'n/a'}</em>
          </div>
        ))}
      </div>
    </section>
  );
}

function SourceStatus({ statuses }: { statuses: FeedStatus[] }) {
  const ok = statuses.filter((status) => status.ok).length;
  return (
    <section className="panel status-panel">
      <div className="panel-head">
        <div>
          <p className="eyebrow">Sources</p>
          <h2>{ok}/{statuses.length || 0} online</h2>
        </div>
      </div>
      <div className="status-list">
        {statuses.slice(0, 12).map((status) => (
          <div className="status-row" key={`${status.category}-${status.source}`}>
            <span className={status.ok ? 'status-dot ok' : 'status-dot bad'} />
            <strong>{status.source}</strong>
            <em>{status.ok ? `${status.count} items` : status.error ?? 'failed'}</em>
          </div>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [category, setCategory] = useState<FinanceCategory>('all');
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [marketSource, setMarketSource] = useState('loading');
  const [newsItems, setNewsItems] = useState<FinanceNewsItem[]>([]);
  const [statuses, setStatuses] = useState<FeedStatus[]>([]);
  const [venues, setVenues] = useState<ExchangeVenue[]>([]);
  const [health, setHealth] = useState<FinanceHealth | null>(null);
  const [query, setQuery] = useState('');
  const [customSymbols, setCustomSymbols] = useState<string[]>(loadWatchlist);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const symbols = useMemo(() => {
    const base = DEFAULT_SYMBOLS.map((symbol) => symbol.symbol);
    return [...new Set([...base, ...customSymbols])];
  }, [customSymbols]);

  async function refresh(nextCategory = category) {
    setIsLoading(true);
    setError(null);
    try {
      const [marketResp, newsResp] = await Promise.all([
        fetchMarketQuotes(symbols),
        fetchFinanceNews(nextCategory, 80),
      ]);
      setQuotes(marketResp.quotes);
      setMarketSource(marketResp.source);
      setNewsItems(newsResp.items);
      setStatuses(newsResp.statuses);
      setLastUpdated(new Date().toISOString());
      if (marketResp.errors.length > 0 || newsResp.source === 'fallback') {
        setError('Some live sources returned fallback data.');
      }
    } catch (refreshError) {
      setError(refreshError instanceof Error ? refreshError.message : 'Refresh failed');
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void Promise.all([
      fetchExchangeVenues().then(setVenues),
      fetchFinanceHealth().then(setHealth),
    ]);
  }, []);

  useEffect(() => {
    void refresh(category);
  }, [category, symbols.join(',')]);

  function addSymbol(raw: string) {
    const symbol = raw.trim().toUpperCase();
    if (!symbol || customSymbols.includes(symbol)) return;
    const next = [...customSymbols, symbol].slice(0, 20);
    setCustomSymbols(next);
    saveWatchlist(next);
  }

  function removeSymbol(symbol: string) {
    const next = customSymbols.filter((item) => item !== symbol);
    setCustomSymbols(next);
    saveWatchlist(next);
  }

  return (
    <main className="app-shell">
      <Header lastUpdated={lastUpdated} isLoading={isLoading} health={health} onRefresh={() => void refresh()} />
      <MarketStrip quotes={quotes} source={marketSource} />
      <CategoryTabs active={category} onSelect={setCategory} />
      {error ? <div className="notice">{error}</div> : null}
      <div className="content-grid">
        <NewsStream items={newsItems} query={query} onQuery={setQuery} />
        <aside className="side-stack">
          <Watchlist customSymbols={customSymbols} onAdd={addSymbol} onRemove={removeSymbol} />
          <VenueMap venues={venues} />
          <SourceStatus statuses={statuses} />
        </aside>
      </div>
    </main>
  );
}

render(<App />, document.getElementById('app')!);
