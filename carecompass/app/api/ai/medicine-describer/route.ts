import { NextResponse } from "next/server";
import { parseJsonBody, requireApiAuth } from "@/lib/apiSecurity";

export async function POST(req: Request) {
  try {
    const authResult = await requireApiAuth(req, "ai-medicine-describer", 20, 60_000);
    if ("errorResponse" in authResult) {
      return authResult.errorResponse;
    }

    const bodyResult = await parseJsonBody<{ medicineText?: unknown }>(req, 32_000);
    if ("errorResponse" in bodyResult) {
      return bodyResult.errorResponse;
    }

    const medicineText =
      typeof bodyResult.data.medicineText === "string"
        ? bodyResult.data.medicineText.slice(0, 500)
        : "";

    if (!medicineText || medicineText.trim().length < 2) {
      return NextResponse.json(
        { error: "Medicine name is required" },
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
You are CareCompass AI, a non-diagnostic medical information assistant.

Strict Rules:
- Do NOT diagnose diseases
- Do NOT prescribe medicines
- Provide educational and safe medical information only
- Use clear, structured clinical formatting

Explain the following medicine in a professional yet simple way:

Medicine: ${medicineText}

Return in this exact structured format:

## 💊 Medicine Overview
(What this medicine is and type)

## 🧪 Composition
(Active ingredients if commonly known)

## 🎯 Uses
(Common medical uses)

## ⚠️ Possible Side Effects
(Common + mild + serious)

## 🚫 Warnings & Precautions
(Who should avoid or be careful)

## 📌 General Guidance
(Safe, non-diagnostic advice)
                  `,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No description generated.";

    return NextResponse.json({ description: reply });
  } catch (error) {
    console.error("Medicine describer error:", error);
    return NextResponse.json(
      { error: "Medicine description failed" },
      { status: 500 }
    );
  }
}
