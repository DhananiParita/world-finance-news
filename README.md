# World Finance News

Standalone finance-domain extraction from the larger WorldMonitor project.

## Run

From the repo root:

```bash
npm run dev:finance-news
```

Or from this folder:

```bash
npm run dev
```

The dev server uses port `3100` by default.

## Finance APIs

The standalone Vite server exposes finance-only endpoints:

```text
GET /api/finance/markets?symbols=%5EGSPC,%5EIXIC,BTC-USD,GC=F
GET /api/finance/news?category=markets&limit=40
GET /api/finance/exchanges
GET /api/finance/health
```

## Extraction Map

Original WorldMonitor finance sources used as the extraction guide:

```text
src/config/variants/finance.ts
src/config/markets.ts
src/config/finance-geo.ts
src/components/MarketPanel.ts
src/components/LiveNewsPanel.ts
src/components/NewsPanel.ts
src/components/FearGreedPanel.ts
src/components/MarketBreadthPanel.ts
src/services/market/index.ts
server/worldmonitor/market/v1/*
server/worldmonitor/news/v1/_feeds.ts
api/rss-proxy.js
```

This first extraction keeps the finance app independent of the full dashboard shell. It uses direct RSS and Yahoo Finance-compatible market fetches in the local dev API, with deterministic fallback data so the UI remains usable when a source is blocked locally.
