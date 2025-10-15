"use client";

import { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { usePersistentState } from "../hooks/usePersistentState";
import ProjectionChart from "./ProjectionChart";
import RiskQuiz from "./RiskQuiz";
import AllocationPie from "./AllocationPie";

type RiskBand = "Conservative" | "Balanced" | "Growth" | "Aggressive";
type HorizonUnit = "years" | "months";

const ASSETS = [
  { ticker: "VOO",  name: "US Large Cap",    cls: "Equity",      role: "Growth" },
  { ticker: "VXUS", name: "Intl Equity",     cls: "Equity",      role: "Diversifier" },
  { ticker: "IJS",  name: "US Small Value",  cls: "Equity",      role: "Diversifier" },
  { ticker: "BND",  name: "US Core Bonds",   cls: "Bond",        role: "Defense" },
  { ticker: "BIL",  name: "T-Bills (Cash)",  cls: "Cash",        role: "Stability" },
  { ticker: "VNQ",  name: "US REITs",        cls: "Real Estate", role: "Income" },
  { ticker: "GLD",  name: "Gold",            cls: "Commodity",   role: "Hedge" },
  { ticker: "IBIT", name: "Bitcoin ETF",     cls: "Crypto",      role: "Satellite" },
] as const;

const MARKET_OPTIONS = ["Equity", "Bond", "Cash", "Real Estate", "Commodity", "Crypto"] as const;

const RISK_PRESETS: Record<RiskBand, Record<string, number>> = {
  Conservative: { VOO: 0.20, VXUS: 0.05, IJS: 0.00, BND: 0.45, BIL: 0.20, VNQ: 0.05, GLD: 0.05, IBIT: 0.00 },
  Balanced:     { VOO: 0.32, VXUS: 0.10, IJS: 0.03, BND: 0.35, BIL: 0.05, VNQ: 0.08, GLD: 0.05, IBIT: 0.02 },
  Growth:       { VOO: 0.42, VXUS: 0.15, IJS: 0.06, BND: 0.22, BIL: 0.02, VNQ: 0.07, GLD: 0.04, IBIT: 0.02 },
  Aggressive:   { VOO: 0.50, VXUS: 0.18, IJS: 0.08, BND: 0.10, BIL: 0.00, VNQ: 0.06, GLD: 0.03, IBIT: 0.05 },
};

const CLASS_OF = Object.fromEntries(ASSETS.map(a => [a.ticker, a.cls])) as Record<
  string,
  typeof MARKET_OPTIONS[number]
>;

const CLASS_RETURN: Record<string, number> = {
  Equity: 0.07, Bond: 0.03, Cash: 0.02, "Real Estate": 0.06, Commodity: 0.02, Crypto: 0.15,
};

const EDUCATION: Record<string, string> = {
  Equity: "Stocks are small pieces of companies. They can power long-term growth but often swing in the short run.",
  Bond: "Bonds are loans to governments or companies. They add stability and pay interest, but can dip when rates rise.",
  Cash: "Cash and T-Bills are very safe and liquid. Good for short-term needs and emergencies.",
  "Real Estate": "REITs give property exposure through the stock market. They add income potential and diversify stocks.",
  Commodity: "Gold can help in inflation or stress. It diversifies a portfolio but doesn’t produce income.",
  Crypto: "Bitcoin (via an ETF) is highly volatile. Consider only small allocations for long horizons.",
};

const LINKS = {
  equities: [
    { name: "Vanguard — VTI", url: "https://investor.vanguard.com/investment-products/etfs/profile/vti" },
    { name: "Schwab — SCHB", url: "https://www.schwabassetmanagement.com/products/schb" },
    { name: "Fidelity", url: "https://www.fidelity.com/go/start-investing" },
  ],
  bonds: [
    { name: "Vanguard — BND", url: "https://investor.vanguard.com/investment-products/etfs/profile/bnd" },
    { name: "Schwab — SCHZ", url: "https://www.schwabassetmanagement.com/products/schz" },
    { name: "Fidelity — FXNAX", url: "https://fundresearch.fidelity.com/mutual-funds/summary/315911693" },
  ],
  cash: [
    { name: "TreasuryDirect — T-Bills", url: "https://www.treasurydirect.gov/marketable-securities/treasury-bills/" },
    { name: "Fidelity Fixed Income", url: "https://fixedincome.fidelity.com/ftgw/fi/FILanding" },
    { name: "Vanguard Treasuries (education)", url: "https://investor.vanguard.com/investor-resources-education/understanding-investment-types/us-treasury-bonds" },
  ],
  reits: [
    { name: "Vanguard — VNQ", url: "https://investor.vanguard.com/investment-products/etfs/profile/vnq" },
    { name: "Schwab — SCHH", url: "https://www.schwabassetmanagement.com/products/schh" },
    { name: "iShares — IYR", url: "https://www.ishares.com/us/products/239521/ishares-us-real-estate-etf" },
  ],
  gold: [
    { name: "SPDR — GLD", url: "https://www.spdrgoldshares.com/" },
    { name: "iShares — IAU", url: "https://www.ishares.com/us/products/239561/ishares-gold-trust-fund" },
    { name: "SPDR — GLDM", url: "https://www.ssga.com/us/en/intermediary/etfs/spdr-gold-minishares-trust-gldm" },
  ],
  crypto: [
    { name: "Robinhood", url: "https://robinhood.com/us/en/" },
    { name: "Fidelity — Crypto ETFs", url: "https://www.fidelity.com/etfs/crypto-funds" },
    { name: "Coinbase", url: "https://www.coinbase.com" },
  ],
};

function bandFor(risk: number): RiskBand {
  if (risk < 25) return "Conservative";
  if (risk < 55) return "Balanced";
  if (risk < 80) return "Growth";
  return "Aggressive";
}

function allocFor(risk: number, markets: string[]) {
  const band = bandFor(risk);
  const base = RISK_PRESETS[band];
  const allowed = new Set(markets);
  const alloc: Record<string, number> = {};
  let total = 0;
  for (const [ticker, w] of Object.entries(base)) {
    const cls = CLASS_OF[ticker];
    if (allowed.has(cls)) {
      alloc[ticker] = w;
      total += w;
    } else {
      alloc[ticker] = 0;
    }
  }
  for (const k of Object.keys(alloc)) alloc[k] = total > 0 ? alloc[k] / total : 0;
  return { band, alloc };
}

function expectedPortfolioReturn(alloc: Record<string, number>) {
  return Object.entries(alloc).reduce((acc, [ticker, w]) => {
    const cls = CLASS_OF[ticker] || "Equity";
    return acc + w * (CLASS_RETURN[cls] ?? 0.05);
  }, 0);
}

function projectSeries({
  months, initial, monthly, annualReturn,
}: { months: number; initial: number; monthly: number; annualReturn: number; }) {
  const rm = Math.pow(1 + annualReturn, 1 / 12) - 1;
  const data: { month: number; value: number }[] = [];
  let value = initial;
  for (let m = 0; m <= months; m++) {
    if (m > 0) value = value * (1 + rm) + monthly;
    data.push({ month: m, value: Math.round(value) });
  }
  return data;
}

function downloadCSV(rows: { ticker:string; name:string; role:string; weight:number; dollars:number }[]) {
  const header = ["Ticker","Name","Role","Weight %","Dollars"];
  const lines = rows.map(r => [
    r.ticker, r.name.replace(/,/g,""), r.role, (r.weight*100).toFixed(2), Math.round(r.dollars).toString()
  ]);
  const csv = [header, ...lines].map(arr => arr.join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "portfoliowise_allocation.csv"; a.click();
  URL.revokeObjectURL(url);
}

type LiveRow = { symbol: string; price: number | null };
type EquityQuote = { symbol: string; price: number | null };
type CryptoQuote = { symbol: string; price: number | null };
type PricesApi = { asOf?: string; equities?: EquityQuote[]; crypto?: CryptoQuote[]; error?: string };

export default function Builder() {
  const [markets, setMarkets]   = usePersistentState<string[]>("pw_markets", ["Equity", "Bond", "Cash", "Real Estate", "Commodity"]);
  const [risk, setRisk]         = usePersistentState<number>("pw_risk", 50);
  const [amount, setAmount]     = usePersistentState<number>("pw_amount", 10000);
  const [monthly, setMonthly]   = usePersistentState<number>("pw_monthly", 200);

  const [horizonUnit, setHorizonUnit] = usePersistentState<HorizonUnit>("pw_horizonUnit", "years");
  const [horizon, setHorizon]         = usePersistentState<number>("pw_horizon", 15);

  // Free-typing buffers
  const [amountStr, setAmountStr]   = useState(String(amount));
  const [monthlyStr, setMonthlyStr] = useState(String(monthly));
  const [horizonStr, setHorizonStr] = useState(String(horizon));
  useEffect(() => setAmountStr(String(amount)), [amount]);
  useEffect(() => setMonthlyStr(String(monthly)), [monthly]);
  useEffect(() => setHorizonStr(String(horizon)), [horizon]);

  // Quiz modal + badge
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizJustSet, setQuizJustSet] = useState(false);
  useEffect(() => { if (quizJustSet) { const t = setTimeout(() => setQuizJustSet(false), 3000); return () => clearTimeout(t);} }, [quizJustSet]);

  // Live prices
  const [live, setLive] = useState<{ asOf?: string; rows: LiveRow[]; loading: boolean; error?: string }>({
    rows: [], loading: true,
  });
  async function loadPrices() {
    try {
      setLive((s) => ({ ...s, loading: true, error: undefined }));
      const r = await fetch("/api/prices?nocache=1", { cache: "no-store" });
      const j = (await r.json()) as PricesApi;
      if (!r.ok) throw new Error(j?.error || "Failed to load");
      const rows: LiveRow[] = [
        ...((j.equities ?? []).map((q) => ({ symbol: q.symbol, price: q.price })) as LiveRow[]),
        ...((j.crypto ?? []).map((c) => ({ symbol: c.symbol, price: c.price })) as LiveRow[]),
      ];
      setLive({ rows, loading: false, asOf: j.asOf });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Failed to load prices";
      setLive({ rows: [], loading: false, error: msg });
    }
  }
  useEffect(() => { loadPrices(); }, []);

  const { band, alloc } = useMemo(() => allocFor(risk, markets), [risk, markets]);

  const rows = useMemo(() =>
    Object.entries(alloc)
      .filter(([, w]) => w > 0.001)
      .map(([ticker, weight]) => {
        const a = ASSETS.find(x => x.ticker === ticker)!;
        return { ticker, name: a.name, role: a.role, weight, dollars: amount * weight };
      }),
    [alloc, amount]
  );

  const totalMonths = horizonUnit === "years" ? horizon * 12 : horizon;
  const annualR = expectedPortfolioReturn(alloc);
  const series = projectSeries({ months: totalMonths, initial: amount, monthly, annualReturn: annualR });

  function handleUnitChange(next: HorizonUnit) {
    if (next === horizonUnit) return;
    let nextValue = horizon;
    if (next === "months") nextValue = horizon * 12;
    else nextValue = Math.max(1, Math.round(horizon / 12));
    setHorizonUnit(next);
    setHorizon(nextValue);
  }

  return (
    <section id="builder" className="w-full max-w-6xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-semibold mb-4">Build your portfolio</h2>

      {/* Controls */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Markets */}
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="font-medium mb-2">1) Choose markets</h3>
          <div className="flex flex-wrap gap-2">
            {MARKET_OPTIONS.map(m => {
              const active = markets.includes(m);
              return (
                <button
                  key={m}
                  className={`px-3 py-1 rounded-2xl border text-sm ${
                    active
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-900 border-slate-700 text-slate-200 hover:border-slate-500"
                  }`}
                  onClick={() =>
                    setMarkets(prev => prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])
                  }
                >
                  {m}
                </button>
              );
            })}
          </div>
          <div className="mt-3">
            <Link href="/learn" className="text-sm text-blue-400 hover:text-blue-300 underline underline-offset-4">
              Learn about each market
            </Link>
          </div>
        </div>

        {/* Risk, Amount, Horizon */}
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <h3 className="font-medium mb-2 flex items-center justify-between">
            2) Risk, amount and horizon
            <button
              onClick={() => setQuizOpen(true)}
              className="text-xs rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 hover:bg-slate-800"
            >
              Take risk quiz
            </button>
          </h3>

          <label className="block text-sm" suppressHydrationWarning>
            Risk: {risk} ({band})
            {quizJustSet && (
              <span className="ml-2 rounded-md bg-green-700/30 px-1.5 py-0.5 text-[11px] text-green-300 align-middle">
                Set by quiz
              </span>
            )}
          </label>
          <input type="range" min={0} max={100} value={risk} onChange={(e)=>setRisk(parseInt(e.target.value))} className="w-full" />

          {/* Initial investment */}
          <label className="block text-sm mt-3">Initial investment ($)</label>
          <input
            type="text"
            inputMode="decimal"
            placeholder="e.g., 10000"
            className="w-full rounded-md border px-2 py-1 bg-slate-900 border-slate-700"
            value={amountStr}
            onChange={(e) => setAmountStr(e.target.value)}
            onBlur={() => {
              const n = Number((amountStr || "").replace(/,/g, ""));
              const safe = Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
              setAmount(safe);
              setAmountStr(String(safe));
            }}
            onKeyDown={(e) => { if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur(); }}
          />

          {/* Monthly contribution */}
          <label className="block text-sm mt-3">Monthly contribution ($)</label>
          <input
            type="text"
            inputMode="decimal"
            placeholder="e.g., 200"
            className="w-full rounded-md border px-2 py-1 bg-slate-900 border-slate-700"
            value={monthlyStr}
            onChange={(e) => setMonthlyStr(e.target.value)}
            onBlur={() => {
              const n = Number((monthlyStr || "").replace(/,/g, ""));
              const safe = Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
              setMonthly(safe);
              setMonthlyStr(String(safe));
            }}
            onKeyDown={(e) => { if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur(); }}
          />

          {/* Horizon Unit + Value */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm mb-1">Unit</label>
              <select
                className="w-full rounded-md border px-2 py-1 bg-slate-900 border-slate-700"
                value={horizonUnit}
                onChange={(e)=>handleUnitChange(e.target.value as HorizonUnit)}
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
            <div>
              <label className="block text-sm mb-1">Horizon ({horizonUnit})</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder={horizonUnit === "years" ? "e.g., 30" : "e.g., 360"}
                className="w-full rounded-md border px-2 py-1 bg-slate-900 border-slate-700"
                value={horizonStr}
                onChange={(e) => setHorizonStr(e.target.value)}
                onBlur={() => {
                  const n = Number((horizonStr || "").replace(/,/g, ""));
                  const min = 1;
                  const safe = Number.isFinite(n) && n >= min ? Math.floor(n) : min;
                  setHorizon(safe);
                  setHorizonStr(String(safe));
                }}
                onKeyDown={(e) => { if (e.key === "Enter") (e.currentTarget as HTMLInputElement).blur(); }}
              />
            </div>
          </div>
        </div>

        {/* Live Prices */}
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-medium">Live prices</h3>
            <button
              onClick={loadPrices}
              className="text-xs rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-slate-200 hover:bg-slate-800"
            >
              Refresh
            </button>
          </div>
          {live.loading && <p className="text-sm text-slate-400">Loading…</p>}
          {live.error && <p className="text-sm text-red-300">Error: {live.error}</p>}
          {!live.loading && !live.error && (
            <>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-300">
                    <th className="py-1">Symbol</th>
                    <th className="py-1">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {live.rows.map((r) => (
                    <tr key={r.symbol} className="border-t border-slate-700">
                      <td className="py-1">{r.symbol}</td>
                      <td className="py-1">
                        {r.price == null ? "—" : `$${Math.round(r.price).toLocaleString()}`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {live.asOf && (
                <p className="text-xs text-slate-500 mt-2">
                  As of {new Date(live.asOf).toLocaleTimeString()}
                </p>
              )}
            </>
          )}
        </div>
      </div>

      {/* Allocation + Pie */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-medium">Allocation</h3>
            <button
              className="px-3 py-1.5 rounded-md bg-slate-950 text-white text-sm hover:bg-slate-900"
              onClick={() => downloadCSV(rows)}
            >
              Download CSV
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-300">
                  <th className="py-1">Ticker</th>
                  <th className="py-1">Name</th>
                  <th className="py-1">Role</th>
                  <th className="py-1">% Weight</th>
                  <th className="py-1">$ Amount</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(r=>(
                  <tr key={r.ticker} className="border-t border-slate-700">
                    <td className="py-1 font-medium">{r.ticker}</td>
                    <td className="py-1">{r.name}</td>
                    <td className="py-1 text-slate-300">{r.role}</td>
                    <td className="py-1">{(r.weight*100).toFixed(1)}%</td>
                    <td className="py-1">${Math.round(r.dollars).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mt-3">
            Expected return is based on long-run averages by asset class (e.g., equities ~7%, bonds ~3%). These are illustrative, not predictions.
          </p>
        </div>

        <AllocationPie
          title="Allocation pie"
          data={rows.map(r => ({ ticker: r.ticker, name: r.name, value: r.weight }))}
        />
      </div>

      {/* Projection */}
      <div className="mt-8">
        <ProjectionChart
          data={series}
          title={`Projected portfolio value (${horizon} ${horizonUnit})`}
          xUnit={horizonUnit}
        />
      </div>

      {/* Education */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        {markets.map(m => (
          <div key={m} className="rounded-xl border border-slate-700 bg-slate-800 p-4">
            <h3 className="font-semibold mb-2">{m} — Key points</h3>
            <p className="text-sm text-slate-300">{EDUCATION[m]}</p>
          </div>
        ))}
      </div>

      {/* Next steps */}
      <section className="mt-10">
        <h3 className="text-xl font-semibold mb-3">Next steps</h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
            <h4 className="font-medium">Do this for each market you included</h4>
            <ol className="mt-2 list-decimal pl-5 space-y-2 text-sm text-slate-300">
              <li>Open your broker’s trade ticket and enter the ticker from your allocation.</li>
              <li>Choose order type, set dollar amount or shares, and submit.</li>
              <li>If you contribute monthly, set up an auto-invest for the same tickers.</li>
              <li>Revisit quarterly to rebalance toward your target weights.</li>
            </ol>
            <p className="mt-2 text-xs text-slate-400">
              Most ETFs and index funds support fractional-dollar investing at major brokers.
            </p>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-800 p-4">
            <h4 className="font-medium">Quick links</h4>
            <div className="mt-2 grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-slate-400 mb-1">Equities</p>
                <ul className="space-y-1">
                  {LINKS.equities.map(l => (
                    <li key={l.url}>
                      <a className="text-blue-400 hover:text-blue-300 underline underline-offset-4" href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Bonds</p>
                <ul className="space-y-1">
                  {LINKS.bonds.map(l => (
                    <li key={l.url}>
                      <a className="text-blue-400 hover:text-blue-300 underline underline-offset-4" href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Cash / T-Bills</p>
                <ul className="space-y-1">
                  {LINKS.cash.map(l => (
                    <li key={l.url}>
                      <a className="text-blue-400 hover:text-blue-300 underline underline-offset-4" href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Real estate</p>
                <ul className="space-y-1">
                  {LINKS.reits.map(l => (
                    <li key={l.url}>
                      <a className="text-blue-400 hover:text-blue-300 underline underline-offset-4" href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Gold</p>
                <ul className="space-y-1">
                  {LINKS.gold.map(l => (
                    <li key={l.url}>
                      <a className="text-blue-400 hover:text-blue-300 underline underline-offset-4" href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-slate-400 mb-1">Crypto</p>
                <ul className="space-y-1">
                  {LINKS.crypto.map(l => (
                    <li key={l.url}>
                      <a className="text-blue-400 hover:text-blue-300 underline underline-offset-4" href={l.url} target="_blank" rel="noopener noreferrer">{l.name}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Crypto is volatile. Keep allocations small and long-term.
            </p>
          </div>
        </div>
      </section>

      {/* Risk Quiz modal */}
      <RiskQuiz
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        onSubmit={(score) => {
          setRisk(score);
          setQuizOpen(false);
          setQuizJustSet(true);
        }}
      />
    </section>
  );
}