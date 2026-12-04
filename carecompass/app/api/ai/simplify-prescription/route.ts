import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/apiSecurity";

export async function POST(req: Request) {
  try {
    const authResult = await requireApiAuth(req, "ai-simplify-prescription", 20, 60_000);
    if ("errorResponse" in authResult) {
      return authResult.errorResponse;
    }

    const bodyResult = await parseJsonBody<{ prescriptionText?: unknown }>(req, 256_000);
    if ("errorResponse" in bodyResult) {
      return bodyResult.errorResponse;
    }

    const prescriptionText =
      typeof bodyResult.data.prescriptionText === "string"
        ? bodyResult.data.prescriptionText.slice(0, 50_000)
        : "";

    if (!prescriptionText || prescriptionText.trim() === "") {
      return NextResponse.json(
        { error: "Prescription text is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "AI service not configured." },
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

Your task is to simplify the following medical prescription.

Rules:
- Do NOT diagnose any condition
- Do NOT suggest new medicines
- Explain abbreviations like BD, OD, HS, SOS
- Explain what each medicine is generally used for
- Explain when to take it (morning/night/before food etc.)
- Use simple language
- Use bullet points

Prescription:
${prescriptionText}
                  `,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    const simplified =
      data.candidates?.[0]?.content?.parts?.[0]?.text;

    return NextResponse.json({ simplified });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Prescription simplification failed" },
      { status: 500 }
    );
  }
}
