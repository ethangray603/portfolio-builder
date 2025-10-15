// app/api/prices/route.ts
import { NextResponse } from "next/server";

type Equity = "VOO" | "VXUS" | "BND" | "VNQ" | "GLD";
type EquityQuote = { symbol: Equity; price: number | null };
type CryptoQuote = { symbol: "BTC"; price: number | null };

const EQUITY_SYMBOLS: Equity[] = ["VOO", "VXUS", "BND", "VNQ", "GLD"];

/**
 * Stooq daily historical CSV endpoint (more reliable than the multi-quote API).
 * Example: https://stooq.com/q/d/l/?s=voo.us&i=d
 * We parse the last non-empty row's 'Close' value.
 */
async function fetchStooqDailyClose(symbol: Equity): Promise<number | null> {
  const url = `https://stooq.com/q/d/l/?s=${symbol.toLowerCase()}.us&i=d`;
  try {
    const res = await fetch(url, { next: { revalidate: 300 } }); // cache 5 min on server
    if (!res.ok) return null;
    const csv = await res.text();

    // CSV header: Date,Open,High,Low,Close,Volume
    // We want the last non-empty data row.
    const lines = csv.trim().split(/\r?\n/).filter(Boolean);
    if (lines.length <= 1) return null;
    const last = lines[lines.length - 1]; // last data row
    const cols = last.split(",");
    if (cols.length < 5) return null;

    const close = Number(cols[4]);
    return Number.isFinite(close) ? close : null;
  } catch {
    return null;
  }
}

async function fetchEquities(): Promise<EquityQuote[]> {
  const results = await Promise.all(
    EQUITY_SYMBOLS.map(async (s) => {
      const price = await fetchStooqDailyClose(s);
      return { symbol: s, price };
    })
  );
  return results;
}

async function fetchBTC(): Promise<CryptoQuote> {
  try {
    const res = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin&vs_currencies=usd",
      { next: { revalidate: 60 } }
    );
    if (!res.ok) return { symbol: "BTC", price: null };
    const j = (await res.json()) as { bitcoin?: { usd?: number } };
    const usd = typeof j?.bitcoin?.usd === "number" ? j.bitcoin.usd : null;
    return { symbol: "BTC", price: usd };
  } catch {
    return { symbol: "BTC", price: null };
  }
}

export async function GET() {
  const [equities, btc] = await Promise.all([fetchEquities(), fetchBTC()]);
  return NextResponse.json({
    asOf: new Date().toISOString(),
    provider: "stooq-daily+coingecko",
    equities,
    crypto: [btc],
  });
}