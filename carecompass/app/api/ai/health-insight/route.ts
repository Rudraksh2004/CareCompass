import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/apiSecurity";

export async function POST(req: Request) {
  try {
    const authResult = await requireApiAuth(req, "ai-health-insight", 20, 60_000);
    if ("errorResponse" in authResult) {
      return authResult.errorResponse;
    }

    const bodyResult = await parseJsonBody<{ logs?: unknown; type?: unknown }>(
      req,
      128_000
    );
    if ("errorResponse" in bodyResult) {
      return bodyResult.errorResponse;
    }

    const rawLogs = Array.isArray(bodyResult.data.logs)
      ? bodyResult.data.logs.slice(0, 100)
      : [];
    const type =
      typeof bodyResult.data.type === "string"
        ? bodyResult.data.type.slice(0, 100)
        : "General";

    if (rawLogs.length === 0) {
      return NextResponse.json({
        insight: "No health data available to analyze.",
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "AI service not configured." },
        { status: 500 }
      );
    }

    const formattedLogs = rawLogs
      .map((log: unknown, i: number) => {
        const val =
          log && typeof log === "object" && "value" in log
            ? String((log as { value: unknown }).value).slice(0, 200)
            : "";
        return `Entry ${i + 1}: ${val}`;
      })
      .join("\n");

    const prompt = `
You are CareCompass AI, a non-diagnostic health assistant.

Health Metric: ${type}

User Health Logs (chronological):
${formattedLogs}

Explain:
1. What the trend suggests (simple language)
2. Whether values are stable, increasing, or fluctuating
3. Lifestyle insights (non-medical)
4. Gentle wellness suggestions
5. Add a short disclaimer: Not medical advice
`;

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "AI insight could not be generated.";

    return NextResponse.json({ insight: text });
  } catch (error) {
    console.error("Health Insight Error:", error);
    return NextResponse.json(
      { insight: "Health insight failed due to server error." },
      { status: 500 }
    );
  }
}
