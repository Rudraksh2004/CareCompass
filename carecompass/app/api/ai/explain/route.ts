import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/apiSecurity";

export async function POST(req: Request) {
  try {
    const authResult = await requireApiAuth(req, "ai-explain", 20, 60_000);
    if ("errorResponse" in authResult) {
      return authResult.errorResponse;
    }

    const bodyResult = await parseJsonBody<{ reportText?: unknown }>(req, 256_000);
    if ("errorResponse" in bodyResult) {
      return bodyResult.errorResponse;
    }

    const reportText =
      typeof bodyResult.data.reportText === "string"
        ? bodyResult.data.reportText.slice(0, 50_000)
        : "";

    if (!reportText || reportText.trim() === "") {
      return NextResponse.json(
        { error: "Report text is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key missing" },
        { status: 500 }
      );
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: `
You are CareCompass, a non-diagnostic AI health assistant.

Explain the following medical report in simple language.

Rules:
- Do NOT diagnose diseases
- Do NOT prescribe treatment
- Use bullet points
- Explain medical terms simply
- Add a section: "When should you consult a doctor?"

Medical Report:
${reportText}
                  `,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("❌ Gemini Error:", data);
      return NextResponse.json(
        { error: "Gemini API failed" },
        { status: 500 }
      );
    }

    const explanation =
      data.candidates?.[0]?.content?.parts?.[0]?.text;

    return NextResponse.json({ explanation });
  } catch (err) {
    console.error("❌ Server Error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
