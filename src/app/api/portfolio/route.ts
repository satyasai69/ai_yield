import { NextResponse } from "next/server";

import { fetchAllPools, buildPrompt } from "@/api/dataPrompt";
import { callAI } from "@/api/aiCall";

type RiskTolerance = "Conservative" | "Moderate" | "Aggressive";
type TimeHorizon = "Short-term" | "Mid-term" | "Long-term";

type RiskProfilePayload = {
  investmentAmount: number;
  riskTolerance: RiskTolerance;
  timeHorizon: TimeHorizon;
};

class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

function validateProfile(profile: RiskProfilePayload) {
  const { investmentAmount, riskTolerance, timeHorizon } = profile;

  if (!Number.isFinite(investmentAmount) || investmentAmount <= 0) {
    throw new ValidationError("investmentAmount must be a positive number");
  }

  const validRisks: RiskTolerance[] = [
    "Conservative",
    "Moderate",
    "Aggressive",
  ];
  if (!validRisks.includes(riskTolerance)) {
    throw new ValidationError(
      `riskTolerance must be one of ${validRisks.join(", ")}`
    );
  }

  const validHorizons: TimeHorizon[] = ["Short-term", "Mid-term", "Long-term"];
  if (!validHorizons.includes(timeHorizon)) {
    throw new ValidationError(
      `timeHorizon must be one of ${validHorizons.join(", ")}`
    );
  }

}

function extractJsonPayload(raw: string) {
  const trimmed = raw.trim();

  const withoutFence = trimmed.startsWith("```")
    ? trimmed.replace(/^```(?:json)?\s*/i, "").replace(/```[\s]*$/i, "").trim()
    : trimmed;

  try {
    return JSON.parse(withoutFence);
  } catch {
    const firstBrace = withoutFence.indexOf("{");
    const lastBrace = withoutFence.lastIndexOf("}");
    if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
      throw new Error("AI response did not contain JSON");
    }
    const candidate = withoutFence.slice(firstBrace, lastBrace + 1);
    return JSON.parse(candidate);
  }
}

export async function POST(req: Request) {
  try {
    const payload = (await req.json()) as RiskProfilePayload;
    validateProfile(payload);

    const pools = await fetchAllPools();
    const prompt = buildPrompt(pools, payload);
    const raw = await callAI(prompt);
    const recommendation = extractJsonPayload(raw);

    return NextResponse.json({ recommendation });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown server error";
    const status = error instanceof ValidationError ? 400 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
