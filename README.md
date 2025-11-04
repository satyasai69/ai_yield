# AI Yield Portfolio Optimizer

AI Yield turns live DeFi pool data into tailored Aave V3 allocation plans powered by an LLM. It ships as a Next.js 16 app with a single-page UI where users set their risk preferences, trigger the optimizer, and review recommendations in rich cards.

## Features
- **Live market snapshot**: pulls top pools from Llama.fi (Aave V3 and other major protocols) before each AI request.
- **Profile-driven prompts**: converts investment amount, risk tolerance, and time horizon into a structured prompt for the model.
- **LLM-backed reasoning**: calls OpenRouter and enforces a JSON-only response containing pool-level allocations and portfolio totals.
- **Interactive results UI**: renders allocation cards with protocol labels, APY expectations, risk scores, and reasoning notes alongside a summary widget.
- **Type-safe API layer**: validates incoming profiles, normalizes AI JSON (even when fenced in Markdown), and surfaces clear errors.

## Prerequisites
- Node.js 20+ (recommended) and npm.
- An OpenRouter API key with access to `openai/gpt-oss-20b:free` or a compatible chat-completion model.

## Environment
Create a `.env` file (or export the variable in your shell) with:

```bash
OPENROUTER_API_KEY=your_openrouter_api_key_here
```

The server route depends on this key to authenticate against OpenRouter.

## Installation

```bash
npm install
```

## Running the app

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) to use the optimizer UI. Adjust the profile, hit **Generate portfolio**, and the cards will populate once the AI response returns.

## Production build

```bash
npm run build
npm run start
```

`npm run build` compiles the client, checks TypeScript, and readies the API route. `npm run start` serves the production bundle.

## API Reference

### `POST /api/portfolio`
Generates an allocation plan.

#### Request body
```json
{
  "investmentAmount": 100000,
  "riskTolerance": "Moderate",
  "timeHorizon": "Mid-term"
}
```

- `riskTolerance`: `"Conservative" | "Moderate" | "Aggressive"`
- `timeHorizon`: `"Short-term" | "Mid-term" | "Long-term"`

#### Response
```jsonc
{
  "recommendation": {
    "recommendations": [
      {
        "poolSymbol": "USDC",
        "chain": "Ethereum",
        "project": "Aave V3",
        "allocation": 40,
        "expectedAPY": 3.2,
        "riskScore": 28,
        "reasoning": [
          "Deep liquidity on mainnet",
          "Stablecoin mitigates volatility"
        ]
      }
    ],
    "portfolioSummary": {
      "expectedPortfolioAPY": 3.0,
      "riskScore": 35,
      "diversificationScore": 82,
      "summaryNotes": [
        "Blend of stablecoin and blue-chip collateral",
        "Balanced across protocols"
      ]
    }
  }
}
```

Responses surface validation errors (`400`) or upstream model failures (`500`) with explanatory messages.

## How it works
1. The UI submits the profile to `/api/portfolio`.
2. The API fetches a fresh batch of pools from Llama.fi (`fetchAllPools`), builds an Aave-centric prompt (`buildPrompt`), and calls OpenRouter (`callAI`).
3. The raw chat completion is parsed into JSON and returned to the client.
4. The client renders summary metrics and per-pool cards with the provided allocation rationale.

## Troubleshooting
- **AI request fails**: confirm `OPENROUTER_API_KEY` is set and the account has quota for the chosen model.
- **Type errors during build**: run `npm run build` locally; Next.js will report any TypeScript issues encountered during compilation.
- **Slow responses**: LLM calls and multi-protocol data fetches can take several seconds; the UI communicates this state to the user.

## Project structure
- `src/api/dataPrompt.ts` – pool typing, data fetcher, and prompt builder.
- `src/api/aiCall.ts` – OpenRouter client wrapper.
- `src/app/api/portfolio/route.ts` – Next.js route that orchestrates validation, data gathering, and AI invocation.
- `src/app/page.tsx` – client-side UI for the optimizer.
- `src/lib/ai-optimizer.ts` – helper script for running the optimizer workflow from the command line.

## License
This project is currently unlicensed; please contact the author if you plan to use it beyond personal experimentation.
