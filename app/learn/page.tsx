"use client";

export default function Learn() {
  type Section = {
    title: string;
    what: string;
    points: string[]; // combined “why” + “watch”
    tickers?: string; // typical ETFs line
  };

  const SECTIONS: Section[] = [
    {
      title: "US Stocks (Large Cap)",
      what:
        "Ownership in leading US companies through a broad index fund. Main engine of long-term growth with short-term swings.",
      points: [
        "Simple, diversified exposure at low cost",
        "Can drop sharply during bear markets",
        "Works best with a multi-year horizon",
      ],
      tickers: "VOO, VTI, SCHB",
    },
    {
      title: "International Stocks",
      what:
        "Companies outside the US across developed and emerging markets. Reduces home bias and adds global growth drivers.",
      points: [
        "Diversifies beyond the US market",
        "Currency moves can help or hurt returns",
        "May lag US stocks for long periods",
      ],
      tickers: "VXUS, IXUS",
    },
    {
      title: "US Bonds (Core)",
      what:
        "Investment-grade Treasuries and corporates. Adds income and stability to balance stock volatility.",
      points: [
        "Lower volatility than stocks",
        "Sensitive to interest rate changes",
        "Lower long-run return than equities",
      ],
      tickers: "BND, AGG, SCHZ",
    },
    {
      title: "Cash & T-Bills",
      what:
        "Very short-term Treasury exposure. Acts like a cash reserve with low risk and high liquidity.",
      points: [
        "Useful for emergencies and near-term goals",
        "Returns can trail inflation",
        "Direct Treasuries often use $100 increments",
      ],
      tickers: "BIL, SGOV, TBIL",
    },
    {
      title: "Real Estate (REITs)",
      what:
        "Public real estate funds. Property exposure and potential income without owning buildings.",
      points: [
        "Diversifies beyond traditional stocks and bonds",
        "Sensitive to interest rates and sector cycles",
        "Can be bumpy over shorter periods",
      ],
      tickers: "VNQ, SCHH, IYR",
    },
    {
      title: "Gold (Commodity)",
      what:
        "Exposure to the price of gold using an ETF. Can help during inflation or market stress.",
      points: [
        "Low correlation to stocks and bonds",
        "Does not produce income",
        "Can go long stretches without growth",
      ],
      tickers: "GLD, IAU",
    },
    {
      title: "Crypto (Bitcoin ETF)",
      what:
        "Bitcoin exposure in ETF form. High potential and very high volatility. Best kept as a small satellite holding.",
      points: [
        "Different drivers than traditional assets",
        "Large drawdowns are common",
        "Suitable only for long horizons at small weights",
      ],
      tickers: "IBIT, FBTC",
    },
  ];

  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-8">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Learn the building blocks</h1>
        <p className="mt-3 text-slate-300">
          A quick guide to each market you can include in your plan. Pick a few core holdings, then adjust risk and contributions in the builder.
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16 grid gap-6 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <article key={s.title} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
            <h2 className="text-xl font-semibold">{s.title}</h2>

            <p className="mt-2 text-slate-300">{s.what}</p>

            <ul className="mt-3 list-disc pl-5 text-slate-300 space-y-1">
              {s.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>

            {s.tickers && (
              <p className="mt-3 text-sm text-slate-400">
                Typical ETFs: <span className="text-slate-200">{s.tickers}</span>
              </p>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}