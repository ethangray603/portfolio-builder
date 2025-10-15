"use client";
import Builder from "../components/Builder";

export default function BuildPage() {
  return (
    <main className="min-h-screen">
      <section className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold mb-2">Build your portfolio</h1>
        <p className="text-slate-300 mb-6">
          Choose markets, set risk, and generate a diversified allocation. Download a CSV when you’re done.
        </p>
        <Builder />
      </section>
    </main>
  );
}
