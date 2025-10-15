"use client";

import { useMemo, useState } from "react";

type Choice = { label: string; value: number }; // value 1..5
type Question = { id: string; prompt: string; choices: Choice[] };

const QUESTIONS: Question[] = [
{
  id: "horizon",
  prompt: "How long until you expect to use most of this money?",
  choices: [
    { label: "Less than 1 year", value: 1 },
    { label: "1–3 years", value: 2 },
    { label: "3–5 years", value: 3 },
    { label: "5–15 years", value: 4 },
    { label: "15+ years", value: 5 },
  ],
},

  {
    id: "dropComfort",
    prompt: "If your portfolio fell 20% in a month, what would you most likely do?",
    choices: [
      { label: "Sell everything to avoid further losses", value: 1 },
      { label: "Sell some and move to safer options", value: 2 },
      { label: "Hold and wait", value: 3 },
      { label: "Buy a little more at lower prices", value: 4 },
      { label: "Buy aggressively to average down", value: 5 },
    ],
  },
  {
    id: "returnGoal",
    prompt: "Which best matches your return goal vs. stability trade-off?",
    choices: [
      { label: "Low return, very stable", value: 1 },
      { label: "Modest return, mostly stable", value: 2 },
      { label: "Balanced growth and stability", value: 3 },
      { label: "Higher growth, accept swings", value: 4 },
      { label: "Max growth, large swings OK", value: 5 },
    ],
  },
  {
    id: "experience",
    prompt: "How familiar are you with investing?",
    choices: [
      { label: "New to it", value: 1 },
      { label: "Somewhat familiar", value: 2 },
      { label: "Comfortable with basics", value: 3 },
      { label: "Experienced", value: 4 },
      { label: "Very experienced", value: 5 },
    ],
  },
  {
    id: "incomeStability",
    prompt: "How stable is your income and emergency savings?",
    choices: [
      { label: "Unstable income, little savings", value: 1 },
      { label: "Somewhat unstable, limited savings", value: 2 },
      { label: "Stable, 3–6 months saved", value: 3 },
      { label: "Stable, 6–12 months saved", value: 4 },
      { label: "Very stable, 12+ months saved", value: 5 },
    ],
  },
  {
    id: "contributionFlex",
    prompt: "If markets drop, how likely are you to keep contributing?",
    choices: [
      { label: "Would stop contributions", value: 1 },
      { label: "Reduce contributions", value: 2 },
      { label: "Keep the same", value: 3 },
      { label: "Increase a bit", value: 4 },
      { label: "Increase a lot", value: 5 },
    ],
  },
];

// Convert average(1..5) → 0..100 risk score (linear)
function scoreToRisk(avg: number) {
  // 1 → 0, 3 → 50, 5 → 100
  return Math.round(((avg - 1) / 4) * 100);
}

export default function RiskQuiz({
  open,
  onClose,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  onSubmit: (riskScore: number) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});

  const answeredCount = Object.keys(answers).length;
  const allAnswered = answeredCount === QUESTIONS.length;

  const avg = useMemo(() => {
    if (!answeredCount) return 3; // neutral
    const sum = Object.values(answers).reduce((a, b) => a + b, 0);
    return sum / answeredCount;
  }, [answers, answeredCount]);

  const riskScore = scoreToRisk(avg);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="risk-quiz-title"
    >
      <div className="w-full max-w-2xl rounded-xl border border-slate-700 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <h2 id="risk-quiz-title" className="text-lg font-semibold">
            Risk assessment
          </h2>
          <button
            onClick={onClose}
            className="rounded-md px-2 py-1 text-slate-300 hover:bg-slate-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="max-h-[70vh] overflow-y-auto p-4 space-y-4">
          {QUESTIONS.map((q) => (
            <div key={q.id} className="rounded-lg border border-slate-800 p-3">
              <p className="mb-2 font-medium text-slate-100">{q.prompt}</p>
              <div className="grid gap-2 md:grid-cols-2">
                {q.choices.map((c) => {
                  const selected = answers[q.id] === c.value;
                  return (
                    <button
                      key={c.value}
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [q.id]: c.value }))
                      }
                      className={`text-left rounded-md border px-3 py-2 ${
                        selected
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-slate-700 bg-slate-800 text-slate-200 hover:border-slate-600"
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-slate-800 p-4">
          <div className="text-sm text-slate-300">
            Current estimate: <span className="font-semibold">{riskScore}</span> / 100
          </div>
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-slate-200 hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              disabled={!allAnswered}
              onClick={() => onSubmit(riskScore)}
              className={`rounded-md px-3 py-1.5 ${
                allAnswered
                  ? "bg-blue-600 text-white hover:bg-blue-700"
                  : "bg-slate-700 text-slate-400"
              }`}
            >
              Use this risk score
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
