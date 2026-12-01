import { NextResponse } from "next/server";
import { db } from "@/lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

interface IncomingAttachment {
  name: string;
  mimeType: string;
  kind: "image" | "text";
  base64Data?: string;
  textContent?: string;
}

export async function POST(req: Request) {
  try {
    const { message, uid, sessionId, attachments } = await req.json();
    const attachedList: IncomingAttachment[] = Array.isArray(attachments)
      ? attachments
      : [];

    if (!message && attachedList.length === 0) {
      return NextResponse.json({ reply: "No message or attachment provided." });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json({ reply: "AI service not configured." });
    }

    // 🔹 Fetch conversation memory
    let historyContext = "";

    if (uid && sessionId) {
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
          .map((msg: any) =>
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

    if (!response.ok) {
      console.error("Gemini Chat API Error:", data);
      return NextResponse.json(
        { reply: "Unable to process the request right now. Please try again." },
        { status: 500 },
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here to help with your health questions.";

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chat API Error:", error);

    return NextResponse.json(
      { reply: "AI chat failed. Please try again." },
      { status: 500 },
    );
  }
}
