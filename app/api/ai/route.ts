import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const prompt = body?.prompt || "Review this tax filing information.";

  if (!process.env.OPENAI_API_KEY) {
    return NextResponse.json({
      mode: "demo",
      text: "Demo AI response: the supplied information appears internally consistent, but supporting evidence should be retained for any deduction claimed."
    });
  }

  try {
    const OpenAI = (await import("openai")).default;
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-5",
      input: [
        {
          role: "system",
          content: "You are the explanation layer for a tax filing prototype. Do not calculate tax yourself. Explain structured tax-engine outputs, identify missing evidence, and avoid declaring a claim fraudulent. This is not tax advice."
        },
        { role: "user", content: prompt }
      ]
    });
    return NextResponse.json({ mode: "openai", text: response.output_text });
  } catch {
    return NextResponse.json({
      mode: "fallback",
      text: "The AI explanation service is unavailable. Continue using the deterministic demo rules and evidence checklist."
    });
  }
}