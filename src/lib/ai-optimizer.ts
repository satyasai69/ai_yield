import { fetchAllPools, buildPrompt } from "../api/dataPrompt";
import { callAI } from "../api/aiCall";

const profile = {
  investmentAmount: 100_000,
  riskTolerance: "Moderate",
  timeHorizon: "Mid-term",
} as const;

/*const pools = await fetchAllPools();
const prompt = buildPrompt(pools, profile);

//console.log(prompt);
const response = await callAI(prompt);
console.log(response); */

console.log("Fetching Aave data...");
const pools = await fetchAllPools();

console.log(`Fetched ${pools.length} pools.`, pools);

const prompt = buildPrompt(pools, profile);
console.log("Prompt ready, calling AI...");

const response = await callAI(prompt);

console.log("\n✅ AI Portfolio Recommendation:\n");
console.log(response);
