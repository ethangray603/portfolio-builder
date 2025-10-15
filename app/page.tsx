// app/page.tsx
"use client";

import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-16 pb-12">
        <div className="grid gap-8 md:grid-cols-2 md:items-center">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Build a smarter portfolio in minutes
            </h1>
            <p className="mt-4 text-slate-300">
              PortfolioWise helps investors of any level turn goals and risk comfort
              into a diversified, easy-to-follow plan. Adjust markets, risk, and
              contributions, then see clear projections.
            </p>
            <div className="mt-6 flex gap-3">
              <Link
                href="/build"
                className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
              >
                Get started
              </Link>
              <a
                href="#how"
                className="inline-flex items-center rounded-lg border border-slate-700 bg-slate-900 px-5 py-2.5 font-medium text-slate-200 hover:border-slate-600"
              >
                How it works
              </a>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Educational demo. Not financial advice.
            </p>
          </div>

          {/* Hero visual card */}
          <div className="rounded-2xl border border-slate-700 bg-slate-800 p-4">
            <div className="rounded-xl bg-slate-900 p-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-slate-300">Example allocation</div>
                <span className="text-xs text-slate-500">Risk: Balanced</span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2 text-sm">
                {[
                  ["VOO", "US Large Cap", "32%"],
                  ["VXUS", "Intl Equity", "10%"],
                  ["BND", "US Core Bonds", "35%"],
                  ["VNQ", "US REITs", "8%"],
                  ["GLD", "Gold", "5%"],
                ].map(([t, _label, w]) => (
                  <div
                    key={t}
                    className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-950 px-3 py-2"
                  >
                    <span className="font-semibold">{t}</span>
                    <span className="text-slate-300">{w}</span>
                  </div>
                ))}
              </div>
              <p className="mt-2 text-xs text-slate-400">
                Preview only. Try the builder for your own mix.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Value props */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Clear", desc: "Explanations for each market: what it is, why it helps, and what to watch." },
            { title: "Personalized", desc: "Pick your markets, set your risk, and get a plan that fits your goals." },
            { title: "Actionable", desc: "Export your allocation and follow broker links to start investing." },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <h3 className="text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-slate-300">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-12">
        <h2 className="text-2xl font-semibold">How it works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-3">
          {[
            { step: "1", title: "Choose markets", desc: "Stocks, bonds, cash, real estate, gold, or crypto. You decide what to include." },
            { step: "2", title: "Set risk and contributions", desc: "Use the risk slider or quick quiz. Add your initial amount and monthly plan." },
            { step: "3", title: "Review and export", desc: "See weights, dollar amounts, and projections. Download a CSV to take action." },
          ].map((s) => (
            <li key={s.step} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <div className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 font-semibold text-white">
                {s.step}
              </div>
              <h3 className="mt-3 text-lg font-semibold">{s.title}</h3>
              <p className="mt-1 text-slate-300">{s.desc}</p>
            </li>
          ))}
        </ol>
        <div className="mt-8">
          <Link href="/build" className="inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">
            Try the builder
          </Link>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-2xl border border-slate-700 bg-slate-800 p-8 text-center">
          <h2 className="text-2xl font-semibold">Ready to build your plan?</h2>
          <p className="mt-2 text-slate-300">It takes about two minutes to get a personalized draft.</p>
          <Link href="/build" className="mt-5 inline-flex items-center rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700">
            Start now
          </Link>
        </div>
      </section>
    </main>
  );
}