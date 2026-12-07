"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import {
  ArrowLeft,
  Sun,
  Moon,
  Shield,
  Sparkles,
  Lock,
  FileText,
  Activity,
  CheckCircle2,
  QrCode,
} from "lucide-react";

interface AuthShellProps {
  mode: "login" | "signup";
  children: React.ReactNode;
}

export default function AuthShell({ mode, children }: AuthShellProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  const isSignup = mode === "signup";

  return (
    <div className="relative isolate min-h-dvh lg:h-dvh lg:overflow-hidden flex flex-col justify-between text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-500">
      {/* ─── AMBIENT MESH & GRID BACKDROP ─── */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className={`absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full blur-[120px] opacity-40 dark:opacity-25 transition-colors duration-700 ${
            isSignup ? "bg-emerald-400/50 dark:bg-emerald-500/40" : "bg-blue-400/50 dark:bg-blue-600/40"
          }`}
        />
        <div
          className={`absolute top-1/3 -right-24 w-[480px] h-[480px] rounded-full blur-[130px] opacity-35 dark:opacity-20 transition-colors duration-700 ${
            isSignup ? "bg-teal-400/45 dark:bg-blue-500/35" : "bg-indigo-400/45 dark:bg-emerald-500/30"
          }`}
        />
        <div className="absolute -bottom-32 left-1/3 w-[440px] h-[440px] rounded-full bg-sky-300/30 dark:bg-indigo-600/20 blur-[120px]" />
        <div
          className="absolute inset-0 opacity-[0.035] dark:opacity-[0.05]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
            backgroundSize: "24px 24px",
          }}
        />
      </div>

      {/* ─── TOP BAR ─── */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-6 md:px-8 pt-3 sm:pt-4 flex items-center justify-between z-20 shrink-0">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] backdrop-blur-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 shadow-sm transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
          <span>Back to Home</span>
        </Link>

        <div className="flex items-center gap-2.5">
          {/* Quick Mode Switcher */}
          <div className="hidden sm:flex items-center p-1 rounded-full border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] backdrop-blur-xl shadow-sm">
            <Link
              href="/auth/login"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                !isSignup
                  ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Sign In
            </Link>
            <Link
              href="/auth/signup"
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                isSignup
                  ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm"
                  : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
              }`}
            >
              Get Started
            </Link>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] backdrop-blur-xl flex items-center justify-center hover:scale-105 hover:border-blue-500/30 active:scale-95 transition-all shadow-sm cursor-pointer group"
          >
            {mounted && isDark ? (
              <Moon className="w-4 h-4 text-blue-400 transition-transform duration-300 group-hover:-rotate-12" />
            ) : (
              <Sun className="w-4 h-4 text-amber-500 transition-transform duration-300 group-hover:rotate-45" />
            )}
          </button>
        </div>
      </header>

      {/* ─── MAIN SPLIT LAYOUT ─── */}
      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 md:px-8 py-2 sm:py-3">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left Editorial Showcase (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center space-y-4 animate-fade-in-up">
            <Link href="/" className="inline-flex items-center gap-2.5 group w-fit">
              <div className="relative flex items-center justify-center">
                <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-blue-500/30 via-indigo-500/20 to-emerald-400/30 blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
                <img
                  src="/logo.png"
                  alt="CareCompass"
                  className="relative w-9 h-9 transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
                  CareCompass
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  AI
                </span>
              </div>
            </Link>

            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/80 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.1] text-[11px] font-semibold text-blue-700 dark:text-blue-300 shadow-sm backdrop-blur-xl">
                <Sparkles className="w-3.5 h-3.5 text-blue-500 dark:text-blue-400" />
                <span>{isSignup ? "Create Your Private Health Hub" : "AI Health Intelligence"}</span>
              </div>

              <h1 className="text-3xl xl:text-[34px] font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
                {isSignup ? (
                  <>
                    Start Decoding Your{" "}
                    <span className="bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600 dark:from-emerald-400 dark:via-teal-300 dark:to-blue-400 bg-clip-text text-transparent">
                      Health Timeline.
                    </span>
                  </>
                ) : (
                  <>
                    Welcome Back to{" "}
                    <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
                      Clinical Clarity.
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {isSignup
                  ? "Set up your encrypted health vault in under a minute—decode lab reports, manage prescriptions, and keep your Emergency ID ready."
                  : "Access your lab report explanations, prescription schedules, vitals trends, and QR Emergency ID in one secure place."}
              </p>
            </div>

            {/* Live Vault Preview Bento Card */}
            <div className="relative rounded-2xl p-[1px] bg-gradient-to-br from-blue-500/25 via-slate-200/60 to-emerald-500/25 dark:from-blue-400/25 dark:via-white/10 dark:to-emerald-400/25 shadow-lg shadow-slate-900/5 dark:shadow-black/40">
              <div className="rounded-[calc(1rem-1px)] bg-white/85 dark:bg-[#081022]/85 backdrop-blur-2xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Live Health Snapshot
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-semibold">
                    <CheckCircle2 className="w-3 h-3" />
                    Synced
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06]">
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      HbA1c Biomarker
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-1.5">
                      <span className="text-base font-bold text-slate-900 dark:text-white">5.4%</span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                        Optimal
                      </span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded-xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06]">
                    <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                      Emergency ID
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        QR Ready
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Feature Pillars */}
            <div className="space-y-2">
              {[
                {
                  icon: <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
                  bg: "bg-blue-500/10 border-blue-500/20",
                  title: "Plain-Language Lab Insights",
                  desc: "OCR & Gemini AI break down complex biomarkers instantly.",
                },
                {
                  icon: <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
                  bg: "bg-emerald-500/10 border-emerald-500/20",
                  title: "Vitals & Medication Tracking",
                  desc: "Monitor trends and keep daily prescriptions organized.",
                },
                {
                  icon: <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
                  bg: "bg-indigo-500/10 border-indigo-500/20",
                  title: "Isolated & Encrypted Storage",
                  desc: "Your health records stay private to your account.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/65 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.07] backdrop-blur-xl shadow-sm hover:border-blue-500/25 dark:hover:border-white/15 transition-colors"
                >
                  <div
                    className={`w-8 h-8 rounded-xl border ${item.bg} flex items-center justify-center shrink-0`}
                  >
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-400 leading-snug">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Form Column */}
          <div className="lg:col-span-7 w-full max-w-[470px] mx-auto">
            {/* Mobile Brand Header */}
            <div className="lg:hidden text-center mb-3 animate-fade-in-up">
              <Link href="/" className="inline-flex items-center gap-2.5 mb-2">
                <img src="/logo.png" alt="CareCompass" className="w-9 h-9" />
                <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
                  CareCompass
                </span>
              </Link>
              <div className="flex items-center justify-center">
                <div className="inline-flex items-center p-1 rounded-full border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] backdrop-blur-xl shadow-sm">
                  <Link
                    href="/auth/login"
                    className={`px-4 py-1 rounded-full text-xs font-semibold transition-all ${
                      !isSignup
                        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-950 shadow-sm"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    Sign In
                  </Link>
                  <Link
                    href="/auth/signup"
                    className={`px-4 py-1 rounded-full text-xs font-semibold transition-all ${
                      isSignup
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-sm"
                        : "text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    Create Account
                  </Link>
                </div>
              </div>
            </div>

            {children}

            {/* Trust Footer Pills */}
            <div
              className="flex flex-wrap items-center justify-center gap-2 mt-3 animate-fade-in-up"
              style={{ animationDelay: "0.15s" }}
            >
              <div className="px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/70 dark:border-white/[0.08] shadow-sm flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Encrypted Private Silo
                </span>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-white/75 dark:bg-white/[0.04] backdrop-blur-xl border border-slate-200/70 dark:border-white/[0.08] shadow-sm flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-blue-500" />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Informational &amp; Non-Diagnostic
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
