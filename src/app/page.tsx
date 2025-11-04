"use client";

import { FormEvent, useState } from "react";

type PortfolioRecommendation = {
  recommendations: Array<{
    poolSymbol: string;
    chain: string;
    project?: string;
    protocol?: string;
    allocation: number;
    reasoning?: string[];
    expectedAPY?: number;
    riskScore?: number;
  }>;
  portfolioSummary?: {
    expectedPortfolioAPY?: number;
    riskScore?: number;
    diversificationScore?: number;
    summaryNotes?: string[];
  };
};

const RISK_OPTIONS: Array<{ label: string; value: "Conservative" | "Moderate" | "Aggressive" }> = [
  { label: "Conservative", value: "Conservative" },
  { label: "Moderate", value: "Moderate" },
  { label: "Aggressive", value: "Aggressive" },
];

const HORIZON_OPTIONS: Array<{ label: string; value: "Short-term" | "Mid-term" | "Long-term" }> = [
  { label: "Short-term", value: "Short-term" },
  { label: "Mid-term", value: "Mid-term" },
  { label: "Long-term", value: "Long-term" },
];

const DEFAULT_PROFILE = {
  investmentAmount: 100_000,
  riskTolerance: "Moderate" as const,
  timeHorizon: "Mid-term" as const,
};

export default function Home() {
  const [investmentAmount, setInvestmentAmount] = useState<string>(
    DEFAULT_PROFILE.investmentAmount.toString()
  );
  const [riskTolerance, setRiskTolerance] = useState<typeof RISK_OPTIONS[number]["value"]>(
    DEFAULT_PROFILE.riskTolerance
  );
  const [timeHorizon, setTimeHorizon] = useState<typeof HORIZON_OPTIONS[number]["value"]>(
    DEFAULT_PROFILE.timeHorizon
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PortfolioRecommendation | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const amountNumber = Number(investmentAmount.replace(/,/g, "").trim());
    if (!Number.isFinite(amountNumber) || amountNumber <= 0) {
      setError("Investment amount must be a positive number");
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch("/api/portfolio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          investmentAmount: amountNumber,
          riskTolerance,
          timeHorizon,
        }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error ?? "Failed to generate recommendation");
      }

      setResult(payload.recommendation);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unexpected error occurred";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 py-16 text-slate-100">
      <main className="mx-auto flex w-full max-w-5xl flex-col gap-10 px-6">
        <header className="space-y-3 text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-slate-400">
            Aave V3 Portfolio Optimizer
          </p>
          <h1 className="text-3xl font-bold sm:text-4xl">Personalize your DeFi strategy</h1>
          <p className="text-slate-300">
            Pick your profile and let the AI craft an allocation across top pools. Results render as
            cards so you can review each pick at a glance.
          </p>
        </header>

        <section className="grid gap-8 lg:grid-cols-[360px,1fr]">
          <form
            onSubmit={onSubmit}
            className="space-y-6 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg backdrop-blur"
          >
            <div>
              <label htmlFor="investment" className="block text-sm font-medium text-slate-300">
                Investment Amount (USD)
              </label>
              <input
                id="investment"
                type="number"
                inputMode="decimal"
                min={1}
                value={investmentAmount}
                onChange={(event) => setInvestmentAmount(event.target.value)}
                className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-2 text-base text-white shadow-inner focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/30"
              />
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-300">Risk Tolerance</span>
              <div className="mt-2 grid grid-cols-1 gap-2">
                {RISK_OPTIONS.map(({ label, value }) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-2 ${
                      riskTolerance === value
                        ? "border-emerald-400 bg-emerald-500/10 text-emerald-200"
                        : "border-slate-700 bg-slate-950 text-slate-200"
                    }`}
                  >
                    <span>{label}</span>
                    <input
                      type="radio"
                      name="riskTolerance"
                      value={value}
                      checked={riskTolerance === value}
                      onChange={() => setRiskTolerance(value)}
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                ))}
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-300">Time Horizon</span>
              <div className="mt-2 grid grid-cols-1 gap-2">
                {HORIZON_OPTIONS.map(({ label, value }) => (
                  <label
                    key={value}
                    className={`flex cursor-pointer items-center justify-between rounded-lg border px-4 py-2 ${
                      timeHorizon === value
                        ? "border-emerald-400 bg-emerald-500/10 text-emerald-200"
                        : "border-slate-700 bg-slate-950 text-slate-200"
                    }`}
                  >
                    <span>{label}</span>
                    <input
                      type="radio"
                      name="timeHorizon"
                      value={value}
                      checked={timeHorizon === value}
                      onChange={() => setTimeHorizon(value)}
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-500 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-emerald-500/60"
            >
              {loading ? "Generating recommendation…" : "Generate portfolio"}
            </button>

            {error && (
              <p className="rounded-lg border border-rose-500/60 bg-rose-500/10 px-4 py-2 text-sm text-rose-200">
                {error}
              </p>
            )}
          </form>

          <section className="space-y-6">
            {!result && !loading && !error && (
              <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/40 p-8 text-center text-slate-400">
                Pick your profile on the left and run the optimizer. AI-backed allocations will land
                here with pool cards and a portfolio overview.
              </div>
            )}

            {loading && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center">
                <p className="text-sm text-slate-300">Fetching on-chain data and drafting the AI prompt…</p>
                <p className="mt-2 text-xs text-slate-500">
                  This can take up to 20 seconds depending on the model response time.
                </p>
              </div>
            )}

            {result?.portfolioSummary && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
                <h2 className="text-xl font-semibold text-white">Portfolio Summary</h2>
                <dl className="mt-4 grid gap-4 sm:grid-cols-3">
                  {typeof result.portfolioSummary.expectedPortfolioAPY === "number" && (
                    <div className="rounded-lg bg-slate-950/60 p-4">
                      <dt className="text-xs uppercase tracking-wide text-slate-400">
                        Expected APY
                      </dt>
                      <dd className="mt-1 text-lg font-semibold text-emerald-300">
                        {result.portfolioSummary.expectedPortfolioAPY.toFixed(2)}%
                      </dd>
                    </div>
                  )}
                  {typeof result.portfolioSummary.riskScore === "number" && (
                    <div className="rounded-lg bg-slate-950/60 p-4">
                      <dt className="text-xs uppercase tracking-wide text-slate-400">Risk Score</dt>
                      <dd className="mt-1 text-lg font-semibold text-emerald-300">
                        {result.portfolioSummary.riskScore}
                      </dd>
                    </div>
                  )}
                  {typeof result.portfolioSummary.diversificationScore === "number" && (
                    <div className="rounded-lg bg-slate-950/60 p-4">
                      <dt className="text-xs uppercase tracking-wide text-slate-400">
                        Diversification
                      </dt>
                      <dd className="mt-1 text-lg font-semibold text-emerald-300">
                        {result.portfolioSummary.diversificationScore}
                      </dd>
                    </div>
                  )}
                </dl>
                {result.portfolioSummary.summaryNotes?.length ? (
                  <ul className="mt-4 list-disc space-y-1 pl-4 text-sm text-slate-300">
                    {result.portfolioSummary.summaryNotes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            )}

            {result?.recommendations?.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {result.recommendations.map((rec) => {
                  const projectLabel =
                    rec.project ?? rec.protocol ?? rec.chain ?? rec.poolSymbol;
                  const metaLabel = projectLabel || "Unknown project";

                  return (
                    <article
                      key={`${rec.poolSymbol}-${rec.chain}`}
                      className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg"
                    >
                      <header className="flex items-baseline justify-between">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{rec.poolSymbol}</h3>
                          <p className="text-xs uppercase tracking-wide text-slate-400">
                            {metaLabel}
                          </p>
                        </div>
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-200">
                          {rec.allocation}% allocation
                        </span>
                      </header>

                      <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        {typeof rec.expectedAPY === "number" && (
                          <div>
                            <dt className="text-slate-400">Expected APY</dt>
                            <dd className="font-medium text-emerald-300">
                              {rec.expectedAPY.toFixed(2)}%
                            </dd>
                          </div>
                        )}
                        {typeof rec.riskScore === "number" && (
                          <div>
                            <dt className="text-slate-400">Risk Score</dt>
                            <dd className="font-medium text-emerald-300">{rec.riskScore}</dd>
                          </div>
                        )}
                      </dl>

                      {rec.reasoning?.length ? (
                        <ul className="mt-4 list-disc space-y-1 pl-4 text-sm text-slate-300">
                          {rec.reasoning.map((reason) => (
                            <li key={reason}>{reason}</li>
                          ))}
                        </ul>
                      ) : null}
                    </article>
                  );
                })}
              </div>
            ) : null}
          </section>
        </section>
      </main>
    </div>
  );
}
