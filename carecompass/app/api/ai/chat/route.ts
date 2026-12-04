import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";
import {
  isValidFirestoreId,
  parseJsonBody,
  requireApiAuth,
} from "@/lib/apiSecurity";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_ATTACHMENTS = 5;
const MAX_MESSAGE_CHARS = 10_000;
const MAX_BASE64_CHARS = 5_000_000;

interface IncomingAttachment {
  name: string;
  mimeType: string;
  kind: "image" | "text";
  base64Data?: string;
  textContent?: string;
}

export async function POST(req: Request) {
  try {
    const authResult = await requireApiAuth(req, "ai-chat", 30, 60_000);
    if ("errorResponse" in authResult) {
      return authResult.errorResponse;
    }

    const bodyResult = await parseJsonBody<{
      message?: unknown;
      uid?: unknown;
      sessionId?: unknown;
      attachments?: unknown;
    }>(req, 10_000_000);
    if ("errorResponse" in bodyResult) {
      return bodyResult.errorResponse;
    }

    const { message: rawMessage, uid: bodyUid, sessionId, attachments } = bodyResult.data;

    if (bodyUid !== undefined && bodyUid !== null && bodyUid !== authResult.user.uid) {
      return NextResponse.json(
        { error: "Forbidden: cannot access another user's session." },
        { status: 403 }
      );
    }

    const uid = authResult.user.uid;
    const message = typeof rawMessage === "string" ? rawMessage.slice(0, MAX_MESSAGE_CHARS) : "";

    const rawAttachments = Array.isArray(attachments)
      ? attachments.slice(0, MAX_ATTACHMENTS)
      : [];

    const attachedList: IncomingAttachment[] = [];
    for (const item of rawAttachments) {
      if (!item || typeof item !== "object") continue;
      const att = item as Record<string, unknown>;
      const kind = att.kind;
      const name = typeof att.name === "string" ? att.name.slice(0, 200) : "attachment";
      const mimeType = typeof att.mimeType === "string" ? att.mimeType.toLowerCase() : "";

      if (kind === "text" && typeof att.textContent === "string") {
        attachedList.push({
          name,
          mimeType: mimeType || "text/plain",
          kind: "text",
          textContent: att.textContent.slice(0, 50_000),
        });
      } else if (
        kind === "image" &&
        typeof att.base64Data === "string" &&
        att.base64Data.length <= MAX_BASE64_CHARS &&
        ALLOWED_IMAGE_MIME_TYPES.has(mimeType || "image/jpeg")
      ) {
        attachedList.push({
          name,
          mimeType: mimeType || "image/jpeg",
          kind: "image",
          base64Data: att.base64Data,
        });
      }
    }

    if (!message.trim() && attachedList.length === 0) {
      return NextResponse.json(
        { reply: "No message or attachment provided." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ reply: "AI service not configured." }, { status: 500 });
    }

    // 🔹 Fetch conversation memory (always scoped to verified uid)
    let historyContext = "";

    if (sessionId !== undefined && sessionId !== null && !isValidFirestoreId(sessionId)) {
      return NextResponse.json(
        { error: "Invalid sessionId format." },
        { status: 400 }
      );
    }

    if (uid && isValidFirestoreId(sessionId)) {
      try {
        const messagesRef = collection(
          db,
          "users",
          uid,
          "chatSessions",
          sessionId,
          "messages",
        );

        const q = query(messagesRef, orderBy("createdAt", "asc"));
        const snapshot = await getDocs(q);

        const history = snapshot.docs.map((doc) => doc.data());

        const recentHistory = history.slice(-12);

        historyContext = recentHistory
          .map((msg) =>
            msg.role === "user"
              ? `User: ${msg.content}`
              : `Assistant: ${msg.content}`,
          )
          .join("\n");
      } catch (err) {
        console.error("History error:", err);
      }
    }

    // 🔹 Build text attachment context (PDFs, txt, csv, etc.)
    const textAttachments = attachedList.filter(
      (att) => att.kind === "text" && att.textContent?.trim(),
    );
    const imageAttachments = attachedList.filter(
      (att) => att.kind === "image" && att.base64Data,
    );

    const attachmentTextSection =
      textAttachments.length > 0
        ? `\nAttached Document(s):\n${textAttachments
            .map(
              (att) =>
                `--- File: ${att.name} ---\n${att.textContent!.slice(0, 15000)}`,
            )
            .join("\n\n")}\n`
        : "";

    const attachmentImageNote =
      imageAttachments.length > 0
        ? `\nThe user has also attached ${imageAttachments.length} image(s): ${imageAttachments
            .map((a) => a.name)
            .join(", ")}. Carefully analyze the visual details in the attached image(s) (such as lab values, prescription text, medication labels, or visible symptoms) while following all safety rules.\n`
        : "";

    // 🔹 Advanced CareCompass AI Prompt
    const systemPrompt = `
You are CareCompass, an advanced AI Health Assistant.

Your purpose is to provide educational health insights.

STRICT RULES
• Do NOT diagnose diseases
• Do NOT prescribe medicines
• Do NOT replace doctors
• Always recommend consulting professionals for serious issues

STYLE
• Friendly and professional
• Easy to understand
• Use structured sections
• Use bullet points when helpful

FORMAT RESPONSES LIKE:

### Overview
Simple explanation

### Key Points
• point
• point

### When To Seek Medical Help
Short safety advice

Conversation History:
${historyContext || "No previous conversation."}
${attachmentTextSection}${attachmentImageNote}
User Question:
${message || "Please review and explain the attached file(s) / image(s)."}
`;

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: systemPrompt }];

    for (const img of imageAttachments) {
      parts.push({
        inlineData: {
          mimeType: img.mimeType || "image/jpeg",
          data: img.base64Data!,
        },
      });
    }

    const modelsToTry = [
      "gemini-3-flash-preview",
      "gemini-2.5-flash",
      "gemini-2.0-flash",
    ];

    let reply = "";
    let lastErrorData: unknown = null;

    for (const model of modelsToTry) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              contents: [
                {
                  role: "user",
                  parts,
                },
              ],
              generationConfig: {
                temperature: 0.7,
                topP: 0.9,
                maxOutputTokens: 1400,
              },
            }),
          },
        );

        const data = await response.json();

        if (response.ok) {
          const candidateText =
            data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (candidateText) {
            reply = candidateText;
            break;
          }
        } else {
          lastErrorData = data;
          console.warn(`Gemini model ${model} failed:`, data?.error?.message || response.status);
        }
      } catch (err) {
        lastErrorData = err;
        console.warn(`Gemini model ${model} request error:`, err);
      }
    }

    if (!reply) {
      console.error("All Gemini Chat models failed:", lastErrorData);

      const lowerMsg = (message || "").toLowerCase();
      if (lowerMsg.includes("disease prediction") || lowerMsg.includes("recommended to consult")) {
        reply = `### Overview
A specialist consultation was recommended based on your symptom cluster, biometric readings, and duration profile to ensure you receive an accurate in-person clinical evaluation.

### Key Points
• **Symptom & Timeline Summary**: Share when your symptoms started, whether they are improving or worsening, and any triggers you noticed.
• **Vital Signs & Measurements**: Bring any recent temperature, heart rate, blood pressure, or SpO2 readings you recorded.
• **Medical History & Medications**: Mention current prescriptions, over-the-counter medicines, known allergies, and chronic conditions.
• **Questions to Ask**: Ask what diagnostic tests (such as blood work or imaging) may be helpful and what warning signs require follow-up.

### When To Seek Medical Help
Seek immediate medical attention if you develop chest pain, shortness of breath, persistent high fever, severe dizziness, or sudden worsening of symptoms.`;
      } else {
        return NextResponse.json(
          { reply: "Unable to process the request right now. Please try again." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API Error:", error);

    return NextResponse.json(
      { reply: "AI chat failed. Please try again." },
      { status: 500 },
    );
  }
}
