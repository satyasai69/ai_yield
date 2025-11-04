type LlamaPool = {
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apyBase: number | null;
  apyReward: number | null;
  apy: number | null;
  rewardTokens: string[] | null;
  pool: string;
  apyPct1D: number | null;
  apyPct7D: number | null;
  apyPct30D: number | null;
  stablecoin: boolean;
  ilRisk: string;
  exposure: string;
  predictions?: {
    predictedClass?: string;
    predictedProbability?: number;
  };
};

type RiskProfile = {
  investmentAmount: number;
  riskTolerance: "Conservative" | "Moderate" | "Aggressive";
  timeHorizon: "Short-term" | "Mid-term" | "Long-term";
};

export async function fetchAllPools(): Promise<LlamaPool[]> {
  const protocols = [
    "aave-v3",
    "Uniswap",
    "Curve",
    "Compound",
    "Balancer",
    "Yearn",
    "Sushi",
    "PancakeSwap",
  ];
  const results = await Promise.all(
    protocols.map(async (protocol) => {
      const res = await fetch(
        `https://yields.llama.fi/pools?project=${protocol}&chain=Ethereum`
      );
      if (!res.ok) throw new Error(`Failed for ${protocol}: ${res.status}`);
      const json = await res.json();
      return json.data as LlamaPool[];
    })
  );
  return results.flat();
}

export function buildPrompt(pools: LlamaPool[], profile: RiskProfile): string {
  const lines = pools
    .slice(0, 30)
    .map(
      (p) => `
- ${p.symbol} (${p.chain})
  * Project: ${p.project}
  * TVL: $${(p.tvlUsd / 1_000_000).toFixed(2)}M
  * Base APY: ${p.apyBase?.toFixed(3) ?? 0}%
  * Reward APY: ${p.apyReward?.toFixed(3) ?? 0}%
  * Total APY: ${p.apy?.toFixed(3) ?? 0}%
  * 7D APY Δ: ${(p.apyPct7D ?? 0).toFixed(3)}%
  * 30D APY Δ: ${(p.apyPct30D ?? 0).toFixed(3)}%
  * Stablecoin: ${p.stablecoin ? "Yes" : "No"}
  * Exposure: ${p.exposure}
  * IL Risk: ${p.ilRisk}
  * Forecast: ${p.predictions?.predictedClass ?? "Unknown"} (${
        p.predictions?.predictedProbability ?? "?"
      }%)
`
    )
    .join("");

  return `
You are an expert DeFi portfolio manager specializing in Aave V3 lending markets.
Analyze the provided pool data and recommend an optimal allocation strategy.

USER PROFILE:
- Investment Amount: $${profile.investmentAmount.toLocaleString()}
- Risk Tolerance: ${profile.riskTolerance}
- Time Horizon: ${profile.timeHorizon}

AAVE V3 POOLS (${pools.length} total):
${lines}

REQUIREMENTS:
1. Choose 3–5 pools suited to the user's profile.
2. Allocate the investment across them (sum = 100 %).
3. Explain each choice (TVL depth, APY stability, volatility).
4. Consider cross-chain diversification.
5. Always include the lending protocol name under "project".
6. Return JSON only.

OUTPUT FORMAT:
\`\`\`json
{
  "recommendations": [
    {
      "poolSymbol": "USDC",
      "chain": "Polygon",
      "project": "Aave V3",
      "allocation": 25,
      "reasoning": ["Stablecoin yield", "Deep liquidity"],
      "expectedAPY": 3.1,
      "riskScore": 25
    }
  ],
  "portfolioSummary": {
    "expectedPortfolioAPY": 2.8,
    "riskScore": 38,
    "diversificationScore": 90,
    "summaryNotes": [
      "Balanced across stable/volatile assets",
      "Diversified across Ethereum, Polygon, Avalanche"
    ]
  }
}
\`\`\`
`;
}
