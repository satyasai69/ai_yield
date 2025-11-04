const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY!; // Set your API key in env

export async function callAI(prompt: string) {
  const response = await fetch(
    "https://openrouter.ai/api/v1/chat/completions",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://yourdomain.com", // optional but helps OpenRouter rank your usage
        "X-Title": "Aave V3 Portfolio Optimizer",
      },
      body: JSON.stringify({
        model: "openai/gpt-oss-20b:free", // "nvidia/nemotron-nano-12b-v2-vl:free",
        messages: [{ role: "user", content: prompt }],
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenRouter API error: ${errText}`);
  }

  const data = await response.json();
  return data.choices?.[0]?.message?.content ?? "No response";
}
