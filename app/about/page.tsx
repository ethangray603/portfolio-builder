"use client";

export default function AboutPage() {
  return (
    <main className="min-h-screen mx-auto max-w-4xl px-4 py-16">
      <h1 className="text-3xl font-bold mb-6">About PortfolioWise</h1>

      <p className="text-slate-300 mb-4">
        PortfolioWise is an educational project built by <span className="font-semibold">Ethan Gray</span>.
        It helps investors explore diversification, risk, and long-term planning with simple,
        interactive tools. It is not financial advice.
      </p>

      <p className="text-slate-300 mb-8">
        You can select markets, set a risk level, choose an initial amount and monthly
        contributions, then see a clear allocation table, a pie chart, and a projected
        growth line. Live snapshots for a few tickers are included for context.
      </p>

      <h2 className="text-2xl font-semibold mb-4">Built With</h2>
      <ul className="list-disc pl-6 space-y-2 text-slate-300">
        <li>Next.js 15 (App Router, API Routes)</li>
        <li>React with TypeScript</li>
        <li>Tailwind CSS for styling</li>
        <li>Recharts for charts and visuals</li>
        <li>Stooq and CoinGecko for price snapshots</li>
        <li>Local storage for saving inputs on your device</li>
      </ul>

      <h2 className="text-2xl font-semibold mt-10 mb-4">Notes</h2>
      <ul className="list-disc pl-6 space-y-2 text-slate-300">
        <li>Figures are illustrative and based on long-run return assumptions by asset class.</li>
        <li>Live prices are lightweight snapshots and may not match broker quotes.</li>
        <li>No user accounts or servers store personal data. Inputs stay in your browser.</li>
      </ul>

      <p className="mt-10 text-center text-slate-400 text-sm">
        Built by Ethan Gray · PortfolioWise © {new Date().getFullYear()}
      </p>
    </main>
  );
}