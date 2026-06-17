import { NextResponse } from "next/server";

const DEEPSEEK_API_KEY = process.env.DEEPSEEKER_API_KEY ?? "";
const DEEPSEEK_BASE_URL = process.env.DEEPSEEKER_BASE_URL ?? "https://api.deepseek.com/v1";

const SYSTEM_PROMPT = `You are a dungeon-master AI for a fantasy idle game called "Dungeon Empire".
Generate a random in-game event. Output ONLY valid JSON, no markdown, no explanation.

The JSON must have these fields:
- title: string (short, dramatic, fantasy-themed — max 8 words)
- description: string (1-2 sentences of flavor text)
- effect: string (gameplay consequence, e.g. "Gain 30 gold", "Lose 10 HP", "+2 ATK permanently")
- goldReward: number or null (gold gained or lost, null if N/A)

Make events varied: some good, some bad, some mysterious. Include rewards, losses, stat boosts, monster encounters.
Keep it appropriate for a dark-fantasy clicker game.`;

export async function POST() {
  if (!DEEPSEEK_API_KEY) {
    return NextResponse.json({ error: "API key not configured" }, { status: 503 });
  }

  try {
    const res = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: "Generate a random dungeon event." },
        ],
        temperature: 0.9,
        max_tokens: 300,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("DeepSeeker API error:", res.status, errText);
      return NextResponse.json({ error: "AI service unavailable" }, { status: 502 });
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content ?? "";
    // Parse JSON from response (strip any markdown fences)
    const jsonStr = content.replace(/```json\s*|```\s*/g, "").trim();
    const parsed = JSON.parse(jsonStr);

    return NextResponse.json({
      title: parsed.title ?? "Mysterious Event",
      description: parsed.description ?? "Something strange happens...",
      effect: parsed.effect ?? "Nothing seems to change.",
      goldReward: typeof parsed.goldReward === "number" ? parsed.goldReward : null,
    });
  } catch (err) {
    console.error("DeepSeeker event generation failed:", err);
    return NextResponse.json({ error: "Failed to generate event" }, { status: 500 });
  }
}
