"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/authFetch";
import { useSearchParams } from "next/navigation";
import {
  createChatSession,
  getChatSessions,
  getMessages,
  saveMessage,
  deleteChatSession,
  updateChatTitle,
} from "@/services/chatService";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Plus,
  Trash2,
  Send,
  PanelLeft,
  Sparkles,
  Copy,
  Check,
  RefreshCcw,
  Bot,
  User as UserIcon,
  MessageSquare,
  X,
  ChevronRight,
  Stethoscope,
  Microscope,
  Pill,
  HeartPulse,
  Search,
  ArrowUpRight,
  Clock,
  Activity,
  Paperclip,
  FileText,
  Image as ImageIcon,
  Loader2,
} from "lucide-react";

type TimestampLike = { toDate?: () => Date } | Date | null | undefined;

interface MessageAttachment {
  name: string;
  type: string;
  size?: number;
  previewUrl?: string;
}

interface PendingAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  kind: "image" | "text";
  previewUrl?: string;
  base64Data?: string;
  textContent?: string;
  pageCount?: number;
}

interface Message {
  role: "user" | "assistant";
  content: string;
  createdAt?: TimestampLike;
  localTime?: string;
  attachments?: MessageAttachment[];
}

interface ChatSession {
  id: string;
  title?: string;
  createdAt?: TimestampLike;
}

const STARTER_PROMPTS = [
  {
    category: "Lab & Diagnostics",
    title: "Interpret blood work",
    description: "Understand LDL cholesterol, Vitamin D & key lab markers.",
    prompt:
      "Can you help me understand what elevated LDL cholesterol and slightly low Vitamin D levels typically indicate, and what questions I should ask my doctor?",
    icon: Microscope,
    accent:
      "from-blue-500/20 to-cyan-500/20 text-blue-600 dark:text-blue-400 border-blue-500/25",
    cardTint:
      "hover:border-blue-500/45 hover:shadow-blue-500/10 bg-gradient-to-br from-white/95 via-white/90 to-blue-50/70 dark:from-[#0d1730]/90 dark:via-[#0b1329]/90 dark:to-blue-950/30",
    pillText: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
    glow: "bg-blue-500/15",
  },
  {
    category: "Medications",
    title: "Check side effects & timing",
    description: "Best practices for meals, dosing schedules & interactions.",
    prompt:
      "What are common side effects and best practices for taking metformin with meals versus on an empty stomach?",
    icon: Pill,
    accent:
      "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    cardTint:
      "hover:border-emerald-500/45 hover:shadow-emerald-500/10 bg-gradient-to-br from-white/95 via-white/90 to-emerald-50/70 dark:from-[#0d1730]/90 dark:via-[#0b1329]/90 dark:to-emerald-950/30",
    pillText:
      "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    glow: "bg-emerald-500/15",
  },
  {
    category: "Symptom Guidance",
    title: "Evaluate persistent fatigue",
    description: "Explore lifestyle factors & when to schedule a checkup.",
    prompt:
      "I've been feeling unusually fatigued and having mild afternoon headaches for the past week. What lifestyle factors or clinical checks should I consider?",
    icon: Stethoscope,
    accent:
      "from-indigo-500/20 to-violet-500/20 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
    cardTint:
      "hover:border-indigo-500/45 hover:shadow-indigo-500/10 bg-gradient-to-br from-white/95 via-white/90 to-indigo-50/70 dark:from-[#0d1730]/90 dark:via-[#0b1329]/90 dark:to-indigo-950/30",
    pillText:
      "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    glow: "bg-indigo-500/15",
  },
  {
    category: "Preventive Care",
    title: "Heart-healthy daily habits",
    description: "Evidence-based nutrition & movement for cardiovascular health.",
    prompt:
      "What evidence-based nutrition and daily movement habits have the strongest impact on lowering resting heart rate and blood pressure?",
    icon: HeartPulse,
    accent:
      "from-rose-500/20 to-amber-500/20 text-rose-600 dark:text-rose-400 border-rose-500/25",
    cardTint:
      "hover:border-rose-500/45 hover:shadow-rose-500/10 bg-gradient-to-br from-white/95 via-white/90 to-rose-50/70 dark:from-[#0d1730]/90 dark:via-[#0b1329]/90 dark:to-rose-950/30",
    pillText: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
    glow: "bg-rose-500/15",
  },
];

function formatMessageTime(msg: Message): string {
  if (msg.localTime) return msg.localTime;
  const createdAt = msg.createdAt;
  if (createdAt && typeof createdAt === "object" && "toDate" in createdAt && typeof createdAt.toDate === "function") {
    return createdAt
      .toDate()
      .toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  if (createdAt instanceof Date) {
    return createdAt.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return "";
}

function formatSessionDate(createdAt: TimestampLike): string {
  if (!createdAt || typeof createdAt !== "object" || !("toDate" in createdAt) || typeof createdAt.toDate !== "function") {
    return "Recent";
  }
  const date = createdAt.toDate();
  const now = new Date();
  const diffDays = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString([], { month: "short", day: "numeric" });
}

function formatFileSize(bytes?: number): string {
  if (!bytes) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export default function ChatPage() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const briefingTriggeredRef = useRef(false);
  const initKeyRef = useRef<string | null>(null);

  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [initializing, setInitializing] = useState(true);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [attachments, setAttachments] = useState<PendingAttachment[]>([]);
  const [processingFiles, setProcessingFiles] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fetchSessions = useCallback(async () => {
    if (!user) return;
    const data = await getChatSessions(user.uid);
    setSessions(data as ChatSession[]);
  }, [user]);

  const loadMessages = useCallback(
    async (sessionId: string) => {
      if (!user) return;
      const msgs = await getMessages(user.uid, sessionId);
      setMessages(msgs as Message[]);
      setActiveSession(sessionId);
      setSuggestions([]);
    },
    [user]
  );

  useEffect(() => {
    if (!user) return;
    const context = searchParams.get("context") || "";
    const specialist = searchParams.get("specialist") || "";
    const initKey = `${user.uid}:${context}:${specialist}`;
    if (initKeyRef.current === initKey) return;
    initKeyRef.current = initKey;

    const runInit = async () => {
      if (context === "briefing" && specialist) {
        const sid = await createChatSession(user.uid);
        setActiveSession(sid);
        setMessages([]);
        await fetchSessions();
        setInitializing(false);
        return;
      }

      const data = (await getChatSessions(user.uid)) as ChatSession[];
      setSessions(data);
      if (data.length > 0) {
        const latest = data[0].id;
        setActiveSession(latest);
        await loadMessages(latest);
      } else {
        const newSessionId = await createChatSession(user.uid);
        setActiveSession(newSessionId);
        setMessages([]);
        await fetchSessions();
      }
      setInitializing(false);
    };

    void runInit();
  }, [user, searchParams, fetchSessions, loadMessages]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 60);
    return () => clearTimeout(timeout);
  }, [messages.length, loading]);

  const handleNewChat = async () => {
    if (!user) return;
    const sessionId = await createChatSession(user.uid);
    setActiveSession(sessionId);
    setMessages([]);
    setSuggestions([]);
    await fetchSessions();
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setSidebarOpen(false);
    }
    textareaRef.current?.focus();
  };

  const handleDeleteChat = async (sessionId: string) => {
    if (!user) return;
    await deleteChatSession(user.uid, sessionId);
    if (activeSession === sessionId) {
      setActiveSession(null);
      setMessages([]);
      setSuggestions([]);
    }
    await fetchSessions();
  };

  const generateSmartTitle = useCallback(
    async (firstMessage: string, sessionId: string) => {
      if (!user) return;
      try {
        const res = await authFetch("/api/ai/generate-title", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: firstMessage }),
        });
        const data = await res.json();
        const title = data.title || "Health Discussion";
        await updateChatTitle(user.uid, sessionId, title);
        await fetchSessions();
      } catch (err) {
        console.error("Title generation error:", err);
      }
    },
    [user, fetchSessions]
  );

  const typeMessage = async (fullText: string) => {
    const chunkSize = 4;
    let currentText = "";
    for (let i = 0; i < fullText.length; i += chunkSize) {
      currentText += fullText.slice(i, i + chunkSize);
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        updated[updated.length - 1] = {
          role: "assistant",
          content: currentText,
          localTime: last?.localTime,
        };
        return updated;
      });
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
  };

  const processFiles = useCallback(async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    setFileError(null);
    setProcessingFiles(true);

    const nextAttachments: PendingAttachment[] = [];

    try {
      for (const file of files) {
        if (file.size > 12 * 1024 * 1024) {
          setFileError(`"${file.name}" exceeds the 12 MB limit.`);
          continue;
        }

        if (file.type.startsWith("image/")) {
          const dataUrl = await readFileAsDataUrl(file);
          const base64Data = dataUrl.split(",")[1] || "";
          nextAttachments.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            mimeType: file.type,
            size: file.size,
            kind: "image",
            previewUrl: dataUrl,
            base64Data,
          });
        } else if (
          file.type === "application/pdf" ||
          file.name.toLowerCase().endsWith(".pdf")
        ) {
          const { extractTextFromPDF } = await import("@/utils/pdfExtractor");
          const { text, pageCount } = await extractTextFromPDF(file);
          if (!text.trim()) {
            setFileError(
              `Could not extract selectable text from "${file.name}". Try uploading an image/screenshot of it instead.`
            );
            continue;
          }
          nextAttachments.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            mimeType: file.type || "application/pdf",
            size: file.size,
            kind: "text",
            textContent: text,
            pageCount,
          });
        } else if (
          file.type.startsWith("text/") ||
          /\.(txt|csv|json|md)$/i.test(file.name)
        ) {
          const text = await file.text();
          nextAttachments.push({
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: file.name,
            mimeType: file.type || "text/plain",
            size: file.size,
            kind: "text",
            textContent: text,
          });
        } else {
          setFileError(
            `Unsupported file type "${file.name}". Please upload images, PDFs, or text/CSV files.`
          );
        }
      }

      if (nextAttachments.length > 0) {
        setAttachments((prev) => [...prev, ...nextAttachments].slice(0, 5));
      }
    } catch (err) {
      console.error("File attachment error:", err);
      setFileError("Failed to process one or more files. Please try again.");
    } finally {
      setProcessingFiles(false);
    }
  }, []);

  const removeAttachment = (id: string) => {
    setAttachments((prev) => prev.filter((a) => a.id !== id));
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = Array.from(e.clipboardData?.items || []);
    const imageFiles = items
      .filter((item) => item.kind === "file" && item.type.startsWith("image/"))
      .map((item) => item.getAsFile())
      .filter((f): f is File => f !== null);

    if (imageFiles.length > 0) {
      e.preventDefault();
      await processFiles(imageFiles);
    }
  };

  const sendMessage = useCallback(
    async (overrideInput?: string) => {
      const rawMessage = overrideInput ?? input;
      const currentAttachments = overrideInput ? [] : attachments;
      if (
        (!rawMessage.trim() && currentAttachments.length === 0) ||
        !user ||
        loading ||
        processingFiles
      ) {
        return;
      }

      const uid = user.uid as string;
      let sessionId = activeSession;
      if (!sessionId) {
        sessionId = await createChatSession(user.uid);
        setActiveSession(sessionId);
        await fetchSessions();
      }

      const nowTime = new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

      const userMessage =
        rawMessage.trim() ||
        `Please analyze ${currentAttachments.length === 1 ? currentAttachments[0].name : "these attached files"}.`;

      const messageAttachments: MessageAttachment[] = currentAttachments.map(
        (a) => ({
          name: a.name,
          type: a.mimeType,
          size: a.size,
          previewUrl: a.previewUrl,
        })
      );

      const isFirstMessage = messages.length === 0;
      setSuggestions([]);
      setFileError(null);
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          content: userMessage,
          localTime: nowTime,
          attachments: messageAttachments.length > 0 ? messageAttachments : undefined,
        },
        { role: "assistant", content: "", localTime: nowTime },
      ]);
      setInput("");
      if (!overrideInput) {
        setAttachments([]);
      }
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
      setLoading(true);

      try {
        await saveMessage(
          uid,
          sessionId,
          "user",
          userMessage,
          messageAttachments.map(({ name, type, size }) => ({
            name,
            type,
            size,
          }))
        );
        if (isFirstMessage) generateSmartTitle(userMessage, sessionId);

        const chatRes = await authFetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message: userMessage,
            uid,
            sessionId,
            attachments: currentAttachments.map((a) => ({
              name: a.name,
              mimeType: a.mimeType,
              kind: a.kind,
              base64Data: a.base64Data,
              textContent: a.textContent,
            })),
          }),
        });
        const chatData = await chatRes.json();
        const aiReply =
          (chatData.reply as string) ||
          "I'm here to help with your health questions.";
        await typeMessage(aiReply);
        await saveMessage(uid, sessionId, "assistant", aiReply);

        try {
          const suggestionRes = await authFetch("/api/ai/suggestions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: aiReply }),
          });
          const suggestionData = await suggestionRes.json();
          setSuggestions(suggestionData.suggestions || []);
        } catch {
          setSuggestions([]);
        }
      } catch (error) {
        console.error("Chat error:", error);
        setMessages((prev) => [
          ...prev.slice(0, -1),
          {
            role: "assistant",
            content: "Clinical connection error. Please try again.",
            localTime: nowTime,
          },
        ]);
      }
      setLoading(false);
    },
    [
      input,
      attachments,
      processingFiles,
      user,
      loading,
      activeSession,
      messages.length,
      fetchSessions,
      generateSmartTitle,
    ]
  );

  useEffect(() => {
    const context = searchParams.get("context");
    const specialist = searchParams.get("specialist");
    const doctor = searchParams.get("doctor");
    if (
      context === "briefing" &&
      (specialist || doctor) &&
      user &&
      !initializing &&
      messages.length === 0 &&
      !briefingTriggeredRef.current
    ) {
      briefingTriggeredRef.current = true;
      const doctorStr = doctor ? `Dr. ${doctor} (${specialist})` : specialist;
      const timer = setTimeout(() => {
        void sendMessage(
          `I was just recommended to consult ${doctorStr} based on my disease prediction. Can you explain why this recommendation was made and what specific clinical details from my profile should I discuss with them during the visit?`
        );
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [user, initializing, searchParams, messages.length, sendMessage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const copyMessage = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const filteredSessions = sessions.filter((s) =>
    (s.title || "Consultation Routine")
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  const activeSessionTitle =
    sessions.find((s) => s.id === activeSession)?.title || "New Consultation";

  return (
    <div className="max-w-[1160px] mx-auto space-y-3.5 sm:space-y-5 animate-in fade-in duration-700">
      {/* ─── HERO SECTION ─── */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.09] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-gradient-to-br from-white/85 via-blue-50/60 to-emerald-50/50 dark:from-[#0a1329]/90 dark:via-[#081024]/90 dark:to-[#071923]/85 backdrop-blur-2xl px-4 py-4 sm:px-6 sm:py-6 md:px-8 md:py-7 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)]">
        {/* Specular top hairline & ambient glows */}
        <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />
        <div className="pointer-events-none absolute -top-20 -right-16 w-72 h-72 rounded-full bg-blue-500/15 dark:bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-emerald-500/15 dark:bg-emerald-500/15 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3.5 sm:gap-5">
          <div className="space-y-1.5 sm:space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/90 dark:bg-white/[0.06] border border-blue-200/80 dark:border-blue-400/20 text-[9px] sm:text-[10px] font-bold uppercase tracking-widest text-blue-700 dark:text-blue-300 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <Sparkles className="w-3 h-3 text-blue-600 dark:text-blue-400" />
              <span>CareCompass AI Health Studio</span>
            </div>

            <h1 className="text-xl sm:text-3xl md:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Intelligent{" "}
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
                Clinical Guidance
              </span>{" "}
              in Seconds
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300/90 leading-relaxed max-w-xl">
              Ask questions about symptoms, medications, or preventive care—and attach lab reports, prescriptions, or medical images for structured, easy-to-understand insights.
            </p>
          </div>

          <div className="flex flex-wrap lg:flex-col items-start lg:items-end gap-2.5 shrink-0">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
                <ImageIcon className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                Images &amp; PDFs
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/85 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-sm">
                <Stethoscope className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Context-Aware
              </span>
            </div>
            <button
              onClick={handleNewChat}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Start New Consultation</span>
            </button>
          </div>
        </div>
      </section>

      {/* ─── MAIN LIQUID-GLASS STUDIO CONTAINER (Compact Viewport Fit) ─── */}
      <div className="glass-refraction relative flex h-[calc(100vh-9rem)] md:h-[calc(100vh-11.5rem)] min-h-[460px] max-h-[680px] rounded-2xl md:rounded-3xl overflow-hidden border border-white/80 dark:border-white/[0.09] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_24px_70px_-15px_rgba(15,23,42,0.16)] dark:shadow-[0_28px_80px_-15px_rgba(0,0,0,0.75)]">
        {/* Top Iridescent Specular Hairline */}
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent z-20" />
        {/* Ambient Corner Glows */}
        <div className="pointer-events-none absolute -top-28 -right-28 w-96 h-96 rounded-full bg-blue-500/[0.11] dark:bg-blue-500/[0.15] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-28 w-80 h-80 rounded-full bg-emerald-500/[0.09] dark:bg-emerald-500/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] rounded-full bg-indigo-500/[0.04] dark:bg-indigo-500/[0.07] blur-3xl" />

        {/* ─── LEFT CONSULTATION SIDEBAR ─── */}
        {sidebarOpen && (
          <aside className="fixed md:relative inset-0 md:inset-auto z-50 md:z-10 w-full md:w-[250px] lg:w-[272px] shrink-0 border-r border-slate-200/70 dark:border-white/[0.07] flex flex-col bg-white/95 dark:bg-[#070e20]/95 md:bg-slate-50/60 md:dark:bg-black/20 backdrop-blur-2xl">
            {/* Mobile Close */}
            <div className="flex md:hidden items-center justify-between px-4 py-3 border-b border-slate-200/70 dark:border-white/[0.07]">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                Consultations
              </span>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300"
                aria-label="Close sidebar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & New Button */}
            <div className="p-3 border-b border-slate-200/60 dark:border-white/[0.06]">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search consultations..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl text-xs font-medium bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all"
                />
              </div>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              <div className="flex items-center justify-between px-2.5 py-1.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                  History ({filteredSessions.length})
                </span>
              </div>

              {filteredSessions.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <MessageSquare className="w-6 h-6 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
                  <p className="text-xs font-medium text-slate-400 dark:text-slate-500">
                    {searchQuery
                      ? "No matching consultations"
                      : "No past consultations yet"}
                  </p>
                </div>
              ) : (
                filteredSessions.map((session) => {
                  const isActive = activeSession === session.id;
                  return (
                    <div
                      key={session.id}
                      onClick={() => {
                        loadMessages(session.id);
                        if (
                          typeof window !== "undefined" &&
                          window.innerWidth < 768
                        ) {
                          setSidebarOpen(false);
                        }
                      }}
                      className={`group relative flex items-center justify-between gap-2 px-3.5 py-3 rounded-2xl cursor-pointer transition-all duration-200 border ${
                        isActive
                          ? "bg-gradient-to-r from-blue-600/10 via-indigo-600/10 to-emerald-500/5 dark:from-blue-500/20 dark:via-indigo-500/15 dark:to-emerald-500/10 border-blue-500/30 dark:border-blue-400/30 shadow-sm"
                          : "bg-transparent border-transparent hover:bg-white/80 dark:hover:bg-white/[0.04] hover:border-slate-200/70 dark:hover:border-white/[0.06]"
                      }`}
                    >
                      {isActive && (
                        <span className="absolute left-0 top-3 bottom-3 w-1 rounded-r-full bg-gradient-to-b from-blue-500 to-emerald-500" />
                      )}

                      <div className="flex items-center gap-3 min-w-0 flex-1 pl-1">
                        <div
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? "bg-blue-600 text-white shadow-sm shadow-blue-600/30"
                              : "bg-slate-200/70 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400"
                          }`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs font-semibold truncate ${
                              isActive
                                ? "text-slate-900 dark:text-white"
                                : "text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            {session.title || "New Consultation"}
                          </p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-medium mt-0.5">
                            {formatSessionDate(session.createdAt)}
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteChat(session.id);
                        }}
                        aria-label="Delete consultation"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        )}

        {/* ─── RIGHT CONVERSATION CANVAS ─── */}
        <div
          className="flex-1 flex flex-col min-w-0 min-h-0 relative z-10"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) {
              setIsDragging(false);
            }
          }}
          onDrop={async (e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files?.length) {
              await processFiles(e.dataTransfer.files);
            }
          }}
        >
          {/* Drag & Drop Overlay */}
          {isDragging && (
            <div className="absolute inset-0 z-40 bg-blue-600/10 dark:bg-blue-500/15 backdrop-blur-sm border-2 border-dashed border-blue-500 rounded-2xl m-2 flex flex-col items-center justify-center pointer-events-none">
              <div className="w-14 h-14 rounded-2xl bg-white dark:bg-[#0b1329] shadow-lg flex items-center justify-center text-blue-600 dark:text-blue-400 mb-3">
                <Paperclip className="w-6 h-6" />
              </div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Drop images or medical documents here
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Supports PNG, JPG, WEBP, PDF, TXT, CSV
              </p>
            </div>
          )}
          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 md:px-5 py-2.5 border-b border-slate-200/70 dark:border-white/[0.07] bg-white/50 dark:bg-white/[0.02] backdrop-blur-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle consultation sidebar"
                className="w-8 h-8 flex items-center justify-center rounded-xl bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all cursor-pointer shrink-0"
              >
                <PanelLeft className="w-4 h-4" />
              </button>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-sm md:text-base font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                    {activeSessionTitle}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 shrink-0">
                    <Activity className="w-2.5 h-2.5" />
                    AI Health Chat
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live
              </div>
              <button
                onClick={handleNewChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-600/25 hover:shadow-blue-600/40 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-4 md:px-6 py-3 md:py-4 space-y-4">
            {/* Empty / Welcome State */}
            {messages.length === 0 && !loading && (
              <div className="min-h-full flex flex-col items-center justify-center max-w-2xl mx-auto py-2 text-center">
                <div className="relative mb-2 mt-0.5">
                  <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-blue-500/25 via-indigo-500/25 to-emerald-500/25 blur-xl animate-pulse-slow" />
                  <div className="absolute -inset-1 rounded-2xl border border-blue-500/20 dark:border-blue-400/20" />
                  <div className="relative w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-500 p-[1.5px] shadow-lg shadow-blue-500/25">
                    <div className="w-full h-full rounded-[14.5px] bg-white dark:bg-[#0b1329] flex items-center justify-center">
                      <Bot className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    </div>
                  </div>
                </div>

                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-[10px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 shadow-sm mb-1.5">
                  <Sparkles className="w-2.5 h-2.5 text-emerald-500" />
                  <span>CareCompass Clinical AI</span>
                </div>

                <h2 className="text-lg md:text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-700 to-emerald-600 dark:from-white dark:via-blue-300 dark:to-emerald-400 bg-clip-text text-transparent mb-1">
                  How can CareCompass help you today?
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mb-3.5 leading-relaxed">
                  Get structured insights on lab reports, medications, symptoms, or upload images &amp; PDFs.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 w-full">
                  {STARTER_PROMPTS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.title}
                        onClick={() => sendMessage(item.prompt)}
                        className={`group relative overflow-hidden p-3 rounded-2xl border border-slate-200/85 dark:border-white/[0.09] text-left hover:-translate-y-0.5 transition-all duration-300 shadow-sm hover:shadow-lg cursor-pointer ${item.cardTint}`}
                      >
                        {/* Subtle hover glow */}
                        <div
                          className={`pointer-events-none absolute -right-8 -top-8 w-20 h-20 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${item.glow}`}
                        />

                        {/* Top Row: Icon + Category Pill + Arrow */}
                        <div className="relative flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-lg bg-gradient-to-br border flex items-center justify-center shrink-0 shadow-sm ${item.accent}`}
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border truncate ${item.pillText}`}
                            >
                              {item.category}
                            </span>
                          </div>

                          <span className="w-6 h-6 rounded-full bg-slate-100/80 dark:bg-white/[0.06] flex items-center justify-center text-slate-400 group-hover:bg-blue-600 group-hover:text-white transition-all duration-200 shrink-0">
                            <ArrowUpRight className="w-3 h-3 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                          </span>
                        </div>

                        {/* Content */}
                        <div className="relative">
                          <p className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Message Thread */}
            {messages.map((msg, index) => {
              const isUser = msg.role === "user";
              const msgTime = formatMessageTime(msg);
              const isStreamingThis =
                loading && index === messages.length - 1 && !isUser;

              return (
                <div
                  key={index}
                  className={`flex w-full animate-in fade-in slide-in-from-bottom-3 duration-300 ${
                    isUser ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`flex gap-3 max-w-[92%] md:max-w-[82%] ${
                      isUser ? "flex-row-reverse" : "flex-row"
                    }`}
                  >
                    {/* Avatar */}
                    <div
                      className={`w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-200 ${
                        isUser
                          ? "bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-600/30 ring-2 ring-white/70 dark:ring-white/10"
                          : "bg-gradient-to-br from-blue-500 via-indigo-500 to-emerald-400 p-[1.5px] shadow-md shadow-blue-500/15"
                      }`}
                    >
                      {isUser ? (
                        <UserIcon className="w-4 h-4" />
                      ) : (
                        <div className="w-full h-full rounded-[14.5px] bg-white dark:bg-[#0b1329] flex items-center justify-center text-blue-600 dark:text-blue-400">
                          <Bot className="w-4 h-4" />
                        </div>
                      )}
                    </div>

                    {/* Bubble */}
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div
                        className={`relative px-4 py-3 md:px-5 md:py-3.5 rounded-2xl text-sm leading-relaxed break-words transition-all group ${
                          isUser
                            ? "bg-gradient-to-br from-blue-600 via-indigo-600 to-violet-600 text-white rounded-tr-sm ring-1 ring-inset ring-white/25 shadow-[0_10px_28px_-6px_rgba(79,70,229,0.45)]"
                            : "bg-gradient-to-b from-white via-white/95 to-slate-50/90 dark:from-[#0f172a]/95 dark:via-[#0d1527]/95 dark:to-[#0a1020]/95 border border-slate-200/85 dark:border-white/[0.09] ring-1 ring-inset ring-white/70 dark:ring-white/[0.04] text-slate-800 dark:text-slate-100 rounded-tl-sm shadow-[0_10px_30px_-10px_rgba(15,23,42,0.1)] dark:shadow-[0_14px_35px_-10px_rgba(0,0,0,0.65)] backdrop-blur-xl before:absolute before:left-0 before:top-3.5 before:bottom-3.5 before:w-[3.5px] before:rounded-r-full before:bg-gradient-to-b before:from-blue-500 before:via-indigo-500 before:to-emerald-500"
                        }`}
                      >
                        {!isUser && (
                          <div className="flex items-center justify-between gap-4 mb-2.5 pb-2 border-b border-slate-200/60 dark:border-white/[0.07]">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-700 to-indigo-700 dark:from-white dark:via-blue-300 dark:to-emerald-300 bg-clip-text text-transparent">
                                CareCompass AI
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                Clinical Insight
                              </span>
                            </div>
                            {msgTime && (
                              <span className="px-2 py-0.5 rounded-full bg-slate-100/80 dark:bg-white/[0.05] text-[10px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5" />
                                {msgTime}
                              </span>
                            )}
                          </div>
                        )}

                        {isUser ? (
                          <div className="space-y-2.5">
                            {msg.attachments && msg.attachments.length > 0 && (
                              <div className="flex flex-wrap gap-2">
                                {msg.attachments.map((att, attIdx) =>
                                  att.previewUrl ? (
                                    <div
                                      key={attIdx}
                                      className="relative rounded-xl overflow-hidden border border-white/25 bg-black/15 max-w-[200px]"
                                    >
                                      <img
                                        src={att.previewUrl}
                                        alt={att.name}
                                        className="max-h-36 w-auto object-cover"
                                      />
                                      <div className="px-2 py-1 text-[10px] font-medium text-white/90 truncate bg-black/30 backdrop-blur-sm">
                                        {att.name}
                                      </div>
                                    </div>
                                  ) : (
                                    <div
                                      key={attIdx}
                                      className="inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-medium text-white max-w-[220px]"
                                    >
                                      {att.type?.startsWith("image/") ? (
                                        <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                                      ) : (
                                        <FileText className="w-3.5 h-3.5 shrink-0" />
                                      )}
                                      <span className="truncate">{att.name}</span>
                                    </div>
                                  )
                                )}
                              </div>
                            )}
                            <p className="text-sm font-medium leading-relaxed whitespace-pre-wrap">
                              {msg.content}
                            </p>
                          </div>
                        ) : (
                          <div className="prose prose-sm dark:prose-invert max-w-none prose-headings:font-bold prose-headings:tracking-tight prose-h3:text-[13px] prose-h3:uppercase prose-h3:tracking-wider prose-h3:text-blue-700 dark:prose-h3:text-blue-300 prose-h3:mt-3.5 prose-h3:mb-1.5 prose-h3:pb-1 prose-h3:border-b prose-h3:border-slate-100 dark:prose-h3:border-white/[0.06] prose-p:text-slate-700 dark:prose-p:text-slate-200 prose-p:leading-relaxed prose-p:my-1.5 prose-li:text-slate-700 dark:prose-li:text-slate-200 prose-li:my-0.5 prose-li:marker:text-blue-500 prose-strong:text-slate-900 dark:prose-strong:text-white prose-strong:font-semibold prose-ul:my-1.5">
                            {msg.content ? (
                              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {msg.content}
                              </ReactMarkdown>
                            ) : (
                              isStreamingThis && (
                                <div className="flex items-center gap-2.5 py-1 text-slate-400">
                                  <div className="flex gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:150ms]" />
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
                                  </div>
                                  <span className="text-xs font-medium">
                                    Analyzing clinical context...
                                  </span>
                                </div>
                              )
                            )}
                          </div>
                        )}

                        {/* User timestamp */}
                        {isUser && msgTime && (
                          <div className="mt-1.5 flex justify-end">
                            <span className="text-[10px] text-blue-100/80 font-medium">
                              {msgTime}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Assistant Action Bar */}
                      {!isUser && msg.content && !isStreamingThis && (
                        <div className="flex items-center gap-1.5 px-0.5 pt-0.5">
                          <button
                            onClick={() => copyMessage(msg.content, index)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/80 dark:bg-white/[0.04] border border-slate-200/75 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 hover:shadow-sm transition-all cursor-pointer"
                          >
                            {copiedIndex === index ? (
                              <>
                                <Check className="w-3 h-3 text-emerald-500" />
                                <span className="text-emerald-600 dark:text-emerald-400">
                                  Copied
                                </span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          <button
                            onClick={() => {
                              const prevUserMsg = [...messages]
                                .slice(0, index)
                                .reverse()
                                .find((m) => m.role === "user");
                              if (prevUserMsg) sendMessage(prevUserMsg.content);
                            }}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/80 dark:bg-white/[0.04] border border-slate-200/75 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-500/30 hover:shadow-sm transition-all disabled:opacity-40 cursor-pointer"
                          >
                            <RefreshCcw className="w-3 h-3" />
                            <span>Regenerate</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={bottomRef} className="h-2" />
          </div>

          {/* ─── SUGGESTED FOLLOW-UPS ─── */}
          {suggestions.length > 0 && !loading && (
            <div className="px-4 md:px-6 pb-2 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1.5">
                <Sparkles className="w-3 h-3 text-amber-500" />
                <span>Suggested follow-ups</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {suggestions.map((s, i) => {
                  const cleanText = s.replace(/\*\*/g, "").replace(/\*/g, "").trim();
                  return (
                    <button
                      key={i}
                      onClick={() => sendMessage(cleanText)}
                      className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 dark:bg-white/[0.05] border border-slate-200/85 dark:border-white/[0.09] text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/45 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-gradient-to-r hover:from-blue-50/80 hover:to-indigo-50/80 dark:hover:from-blue-500/15 dark:hover:to-indigo-500/15 hover:-translate-y-0.5 transition-all shadow-sm hover:shadow cursor-pointer"
                    >
                      <span className="truncate max-w-[300px]">{cleanText}</span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ─── FLOATING COMPOSER BAR ─── */}
          <div className="px-3 md:px-6 pb-2.5 pt-1.5 border-t border-slate-200/50 dark:border-white/[0.05] bg-white/40 dark:bg-white/[0.01] backdrop-blur-xl">
            <div className="relative max-w-3xl mx-auto">
              {/* Hidden File Input */}
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/*,.pdf,.txt,.csv,.json,.md"
                className="hidden"
                onChange={async (e) => {
                  if (e.target.files?.length) {
                    await processFiles(e.target.files);
                    e.target.value = "";
                  }
                }}
              />

              {/* File Error Notice */}
              {fileError && (
                <div className="mb-2 flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-xs font-medium text-rose-600 dark:text-rose-400">
                  <span>{fileError}</span>
                  <button
                    type="button"
                    onClick={() => setFileError(null)}
                    className="p-0.5 hover:bg-rose-500/15 rounded-md cursor-pointer"
                    aria-label="Dismiss file error"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Attachment Preview Strip */}
              {(attachments.length > 0 || processingFiles) && (
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  {attachments.map((att) => (
                    <div
                      key={att.id}
                      className="group relative flex items-center gap-2 pl-2 pr-2.5 py-1.5 rounded-xl bg-white/95 dark:bg-[#0f172a]/95 border border-slate-200/80 dark:border-white/[0.1] shadow-sm max-w-[230px]"
                    >
                      {att.previewUrl ? (
                        <img
                          src={att.previewUrl}
                          alt={att.name}
                          className="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-200/60 dark:border-white/10"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                          <FileText className="w-4 h-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {att.name}
                        </p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500">
                          {att.pageCount
                            ? `${att.pageCount} page${att.pageCount > 1 ? "s" : ""}`
                            : formatFileSize(att.size)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAttachment(att.id)}
                        aria-label={`Remove ${att.name}`}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                  {processingFiles && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs font-medium text-blue-600 dark:text-blue-400">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Reading file...</span>
                    </div>
                  )}
                </div>
              )}

              <div
                className={`absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500 blur-md transition-opacity duration-500 pointer-events-none ${
                  input.trim() || attachments.length > 0 ? "opacity-25" : "opacity-0"
                }`}
              />

              <div className="relative flex items-end gap-2 bg-white/95 dark:bg-[#0b1329]/95 border border-slate-200/90 dark:border-white/[0.1] rounded-2xl px-3 py-2 shadow-lg shadow-slate-900/[0.04] dark:shadow-black/30 focus-within:border-blue-500/50 transition-all">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={loading || processingFiles}
                  title="Attach images, PDFs, or text files"
                  aria-label="Attach files or images"
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-all cursor-pointer disabled:opacity-40"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  placeholder="Ask about symptoms, lab reports, or attach an image / PDF..."
                  rows={1}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement;
                    target.style.height = "auto";
                    target.style.height =
                      Math.min(target.scrollHeight, 160) + "px";
                  }}
                  className="flex-1 bg-transparent border-none focus:outline-none focus:ring-0 text-sm md:text-[15px] font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 resize-none py-1.5 max-h-40 leading-relaxed"
                />

                <button
                  onClick={() => sendMessage()}
                  disabled={
                    loading ||
                    processingFiles ||
                    (!input.trim() && attachments.length === 0)
                  }
                  aria-label="Send message"
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all duration-200 ${
                    (input.trim() || attachments.length > 0) &&
                    !loading &&
                    !processingFiles
                      ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/30 hover:shadow-lg hover:scale-105 active:scale-95 cursor-pointer"
                      : "bg-slate-100 dark:bg-white/[0.06] text-slate-400 dark:text-slate-500 cursor-not-allowed"
                  }`}
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-2 flex items-center justify-between px-1 text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                <span>
                  Informational only — always consult a qualified physician for medical decisions.
                </span>
                <span className="hidden sm:inline">
                  Attach images/PDFs · Enter to send · Shift + Enter for new line
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
