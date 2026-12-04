import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/apiSecurity";

export async function POST(req: Request) {
  try {
    const authResult = await requireApiAuth(req, "ai-trend-detection", 20, 60_000);
    if ("errorResponse" in authResult) {
      return authResult.errorResponse;
    }

    const bodyResult = await parseJsonBody<{
      logs?: unknown;
      type?: unknown;
      profile?: unknown;
    }>(req, 128_000);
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
    const profileObj =
      bodyResult.data.profile && typeof bodyResult.data.profile === "object"
        ? (bodyResult.data.profile as Record<string, unknown>)
        : {};
    const profile = {
      name: typeof profileObj.name === "string" ? profileObj.name.slice(0, 100) : "User",
      age: profileObj.age !== undefined ? String(profileObj.age).slice(0, 10) : "Unknown",
      bloodGroup:
        typeof profileObj.bloodGroup === "string"
          ? profileObj.bloodGroup.slice(0, 10)
          : "Unknown",
    };

    if (rawLogs.length < 2) {
      return NextResponse.json({
        analysis: "Add at least 2 logs to detect trends.",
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
You are CareCompass AI Trend Analyzer (NON-DIAGNOSTIC).

User Profile:
Name: ${profile?.name || "User"}
Age: ${profile?.age || "Unknown"}
Blood Group: ${profile?.bloodGroup || "Unknown"}

Metric: ${type}

Health Data (chronological):
${formattedLogs}

Provide:
- Trend direction (Increasing / Stable / Fluctuating / Decreasing)
- Pattern analysis
- Lifestyle insights (non-medical)
- Gentle suggestions
- Safety disclaimer (not medical advice)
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

    const analysis =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Trend analysis could not be generated.";

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Trend Detection Error:", error);
    return NextResponse.json(
      { analysis: "Trend detection failed." },
      { status: 500 }
    );
  }
}
