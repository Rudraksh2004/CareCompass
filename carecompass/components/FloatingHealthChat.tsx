"use client";

import { useState, useRef, useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/authFetch";
import { createChatSession, saveMessage } from "@/services/chatService";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Bot,
  Sparkles,
  X,
  Send,
  Maximize2,
  Stethoscope,
  Pill,
  Microscope,
} from "lucide-react";

interface QuickMessage {
  role: "user" | "assistant";
  content: string;
}

const QUICK_CHIPS = [
  {
    label: "Explain lab values",
    prompt: "What do common blood test markers like CBC, HbA1c, and TSH measure?",
    icon: Microscope,
  },
  {
    label: "Medication timing",
    prompt: "What is the difference between taking medicine before vs. after meals?",
    icon: Pill,
  },
  {
    label: "Symptom check",
    prompt: "When should a mild fever or headache be evaluated by a doctor?",
    icon: Stethoscope,
  },
];

const HIDDEN_PATHS = ["/", "/auth/login", "/auth/signup", "/dashboard/chat"];

export default function FloatingHealthChat() {
  const pathname = usePathname();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<QuickMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: "smooth" });
      }, 60);
    }
  }, [messages.length, loading, open]);

  // Hide on landing, login, signup, and the full chat page itself
  const isHidden =
    !pathname ||
    HIDDEN_PATHS.some((p) =>
      p === "/" ? pathname === "/" : pathname.startsWith(p)
    );

  if (isHidden || !user) {
    return null;
  }

  const sendQuickMessage = async (overrideText?: string) => {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    setInput("");
    if (inputRef.current) {
      inputRef.current.style.height = "auto";
    }

    setMessages((prev) => [
      ...prev,
      { role: "user", content: text },
      { role: "assistant", content: "" },
    ]);
    setLoading(true);

    try {
      let activeSid = sessionId;
      if (user?.uid && !activeSid) {
        activeSid = await createChatSession(user.uid);
        setSessionId(activeSid);
      }

      if (user?.uid && activeSid) {
        await saveMessage(user.uid, activeSid, "user", text);
      }

      const res = await authFetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          uid: user?.uid || undefined,
          sessionId: activeSid || undefined,
        }),
      });

      const data = await res.json();
      const reply =
        (data.reply as string) ||
        "I'm here to help with your health questions.";

      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = { role: "assistant", content: reply };
        return updated;
      });

      if (user?.uid && activeSid) {
        await saveMessage(user.uid, activeSid, "assistant", reply);
      }
    } catch {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          role: "assistant",
          content: "Unable to reach CareCompass AI right now. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendQuickMessage();
    }
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[95] flex flex-col items-end">
      {/* ─── FLOATING QUICK-CHAT POPOVER ─── */}
      {open && (
        <div className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] h-[440px] sm:h-[500px] max-h-[calc(100vh-5.5rem)] sm:max-h-[calc(100vh-7.5rem)] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/80 dark:border-white/[0.1] ring-1 ring-inset ring-white/50 dark:ring-white/[0.05] bg-white/85 dark:bg-[#070f24]/90 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_24px_70px_-10px_rgba(15,23,42,0.28)] dark:shadow-[0_28px_80px_-10px_rgba(0,0,0,0.8)] flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
          {/* Header */}
          <div className="relative px-3.5 sm:px-4 py-2.5 sm:py-3.5 border-b border-slate-200/70 dark:border-white/[0.08] bg-gradient-to-r from-blue-600/[0.07] via-indigo-600/[0.05] to-emerald-500/[0.07] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-500 p-[1.5px] shadow-md shadow-blue-500/20">
                <div className="w-full h-full rounded-[10.5px] bg-white dark:bg-[#0a132c] flex items-center justify-center">
                  <Bot className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-[#070f24]" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                  CareCompass AI
                </h3>
                <p className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Quick Health Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Link
                href="/dashboard/chat"
                onClick={() => setOpen(false)}
                title="Open full AI Health Chat"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.08] text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all"
              >
                <Maximize2 className="w-3 h-3" />
                <span>Full Studio</span>
              </Link>
              <button
                onClick={() => setOpen(false)}
                aria-label="Close quick chat"
                className="w-8 h-8 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/[0.08] transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center px-2">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15 border border-blue-500/20 flex items-center justify-center mb-3">
                  <Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  Need quick clinical clarity?
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 mb-4 max-w-[260px]">
                  Ask a health question from any page, or open the full studio for session history.
                </p>

                <div className="w-full space-y-2">
                  {QUICK_CHIPS.map((chip) => {
                    const Icon = chip.icon;
                    return (
                      <button
                        key={chip.label}
                        onClick={() => void sendQuickMessage(chip.prompt)}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] hover:border-blue-500/40 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
                      >
                        <Icon className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">{chip.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={idx}
                    className={`flex ${
                      isUser ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isUser
                          ? "bg-gradient-to-br from-blue-600 to-indigo-600 text-white rounded-tr-sm shadow-sm"
                          : "bg-white/95 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 rounded-tl-sm"
                      }`}
                    >
                      {isUser ? (
                        <p className="font-medium whitespace-pre-wrap">
                          {msg.content}
                        </p>
                      ) : msg.content ? (
                        <div className="prose prose-xs dark:prose-invert max-w-none prose-p:my-1 prose-h3:text-xs prose-h3:font-bold prose-h3:mt-2 prose-h3:mb-1 prose-ul:my-1 prose-li:my-0.5">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 py-1 text-slate-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-bounce [animation-delay:150ms]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce [animation-delay:300ms]" />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <div className="p-3 border-t border-slate-200/70 dark:border-white/[0.08] bg-white/60 dark:bg-white/[0.02]">
            <div className="flex items-end gap-2 bg-white dark:bg-[#0c1631] border border-slate-200/90 dark:border-white/[0.1] rounded-2xl px-3 py-2 focus-within:border-blue-500/50 transition-all">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask a health question..."
                rows={1}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height =
                    Math.min(target.scrollHeight, 96) + "px";
                }}
                className="flex-1 bg-transparent border-none focus:outline-none text-xs font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 resize-none py-1 max-h-24"
              />
              <button
                onClick={() => void sendQuickMessage()}
                disabled={loading || !input.trim()}
                aria-label="Send quick message"
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all ${
                  input.trim() && !loading
                    ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm hover:scale-105 cursor-pointer"
                    : "bg-slate-100 dark:bg-white/[0.06] text-slate-400 cursor-not-allowed"
                }`}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── FLOATING ACTION BUTTON (FAB) ─── */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI Health Chat" : "Open AI Health Chat"}
        className="group relative flex items-center gap-2.5 p-1 sm:p-1.5 sm:pr-4 rounded-full bg-white/85 dark:bg-[#0a132c]/90 border border-white/90 dark:border-white/[0.12] ring-1 ring-blue-500/20 backdrop-blur-2xl shadow-[0_14px_40px_-8px_rgba(37,99,235,0.45)] hover:shadow-[0_18px_50px_-6px_rgba(37,99,235,0.65)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 cursor-pointer"
      >
        {/* Outer Ambient Glow */}
        <span className="pointer-events-none absolute -inset-1 rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 opacity-25 group-hover:opacity-45 blur-md transition-opacity duration-300" />

        <span className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-500 flex items-center justify-center text-white shadow-inner">
          {open ? (
            <X className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-200" />
          ) : (
            <Bot className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110" />
          )}
          {!open && (
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400 ring-2 ring-white dark:ring-[#0a132c] animate-pulse" />
          )}
        </span>

        <span className="relative hidden sm:flex flex-col items-start text-left pr-0.5">
          <span className="text-xs font-extrabold tracking-tight text-slate-900 dark:text-white leading-none">
            AI Health Chat
          </span>
          <span className="text-[10px] font-semibold text-blue-600 dark:text-emerald-400 mt-0.5 leading-none">
            {open ? "Minimize" : "Ask Bio-Core"}
          </span>
        </span>
      </button>
    </div>
  );
}
