"use client";

import React, { useEffect, useRef } from "react";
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
} from "lucide-react";

/* ─── Starfield Canvas ─── */
const StarField = ({ isDark }: { isDark: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let stars: { x: number; y: number; size: number; speed: number; opacity: number; pulse: number }[] = [];

    const initStars = () => {
      stars = [];
      const count = isDark ? 100 : 45;
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          size: Math.random() * 1.6 + 0.4,
          speed: Math.random() * 0.2 + 0.05,
          opacity: Math.random() * 0.6 + 0.2,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars();
    };

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      stars.forEach((star) => {
        star.pulse += 0.012;
        const flicker = 0.55 + Math.sin(star.pulse) * 0.45;
        ctx.fillStyle = isDark
          ? `rgba(147, 197, 253, ${star.opacity * flicker * 0.55})`
          : `rgba(59, 130, 246, ${star.opacity * flicker * 0.18})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
        star.y -= star.speed;
        if (star.y < 0) star.y = canvas.height;
      });
      animationFrameId = window.requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    resize();
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(animationFrameId);
    };
  }, [isDark]);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
};

interface AuthShellProps {
  mode: "login" | "signup";
  children: React.ReactNode;
}

export default function AuthShell({ mode, children }: AuthShellProps) {
  const { theme, toggleTheme, mounted } = useTheme();
  const isDark = mounted ? theme === "dark" : false;

  const isSignup = mode === "signup";

  return (
    <div className="relative isolate min-h-screen flex flex-col justify-between text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-500">
      {/* ─── LUMINOUS AURORA & MESH BACKGROUND ─── */}
      <div className="fixed inset-0 -z-10 pointer-events-none bg-gradient-to-br from-[#e8f0fe] via-[#f3f6fc] to-[#e6f7f1] dark:from-[#020617] dark:via-[#060d1f] dark:to-[#021019] transition-colors duration-700">
        <div className="absolute top-[-18%] left-1/2 -translate-x-1/2 w-[1000px] h-[560px] rounded-full bg-gradient-to-b from-blue-400/35 via-indigo-300/25 to-transparent dark:from-blue-500/25 dark:via-indigo-500/15 dark:to-transparent blur-[110px]" />

        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-[12%] -left-[10%] w-[60%] h-[60%] rounded-full bg-sky-400/30 dark:bg-blue-600/22 blur-[120px] animate-fluid-mesh" />
          <div className="absolute top-[24%] -right-[12%] w-[52%] h-[52%] rounded-full bg-indigo-400/25 dark:bg-indigo-600/20 blur-[120px] animate-fluid-mesh [animation-delay:4s]" />
          <div className="absolute -bottom-[15%] left-[12%] w-[58%] h-[58%] rounded-full bg-emerald-400/25 dark:bg-emerald-500/18 blur-[120px] animate-fluid-mesh [animation-delay:2s]" />
        </div>

        <div
          className="absolute inset-0 opacity-[0.32] dark:opacity-[0.15]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(59, 130, 246, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(59, 130, 246, 0.08) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(ellipse 80% 75% at 50% 35%, #000 35%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 35%, #000 35%, transparent 100%)",
          }}
        />

        <StarField isDark={isDark} />
      </div>

      {/* ─── TOP BAR ─── */}
      <div className="w-full max-w-6xl mx-auto px-5 md:px-8 pt-6 flex items-center justify-between z-20">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/80 dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 shadow-sm transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Home</span>
        </Link>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="w-10 h-10 rounded-xl border border-white/80 dark:border-white/[0.08] bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl flex items-center justify-center hover:scale-105 transition-all shadow-sm cursor-pointer"
        >
          {mounted && isDark ? (
            <Moon className="w-4 h-4 text-blue-400" />
          ) : (
            <Sun className="w-4 h-4 text-amber-500" />
          )}
        </button>
      </div>

      {/* ─── MAIN SPLIT LAYOUT ─── */}
      <main className="flex-1 flex items-center justify-center px-5 md:px-8 py-8 md:py-12">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Editorial Showcase (Desktop) */}
          <div className="hidden lg:flex lg:col-span-5 flex-col justify-center space-y-8 animate-fade-in-up">
            <Link href="/" className="inline-flex items-center gap-3 group w-fit">
              <img
                src="/logo.png"
                alt="CareCompass"
                className="w-11 h-11 transition-transform duration-300 group-hover:scale-105"
              />
              <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
                CareCompass
              </span>
            </Link>

            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-blue-400/25 text-[11px] font-semibold text-blue-700 dark:text-blue-300 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                <span>{isSignup ? "Create Your Private Health Hub" : "AI Health Intelligence"}</span>
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight leading-[1.12] text-slate-900 dark:text-white">
                {isSignup ? (
                  <>
                    Start Decoding Your{" "}
                    <span className="bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent">
                      Health Timeline.
                    </span>
                  </>
                ) : (
                  <>
                    Welcome Back to{" "}
                    <span className="bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">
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

            {/* Feature Pillars */}
            <div className="space-y-3.5">
              {[
                {
                  icon: <FileText className="w-4 h-4 text-blue-600 dark:text-blue-400" />,
                  bg: "bg-blue-500/10",
                  title: "Plain-Language Lab Insights",
                  desc: "OCR & Gemini AI break down complex biomarkers instantly.",
                },
                {
                  icon: <Activity className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />,
                  bg: "bg-emerald-500/10",
                  title: "Vitals & Medication Tracking",
                  desc: "Monitor trends and keep daily prescriptions organized.",
                },
                {
                  icon: <Lock className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />,
                  bg: "bg-indigo-500/10",
                  title: "Isolated & Encrypted Storage",
                  desc: "Your health records stay private to your account.",
                },
              ].map((item) => (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/65 dark:bg-white/[0.03] border border-white/80 dark:border-white/[0.07] backdrop-blur-xl shadow-sm"
                >
                  <div className={`w-9 h-9 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{item.title}</div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Auth Form Column */}
          <div className="lg:col-span-7 w-full max-w-[460px] mx-auto">
            {/* Mobile Brand Header */}
            <div className="lg:hidden text-center mb-6 animate-fade-in-up">
              <Link href="/" className="inline-flex items-center gap-2.5 mb-2">
                <img src="/logo.png" alt="CareCompass" className="w-9 h-9" />
                <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent">
                  CareCompass
                </span>
              </Link>
            </div>

            {children}

            {/* Trust Footer Pills */}
            <div
              className="flex flex-wrap items-center justify-center gap-3 mt-6 animate-fade-in-up"
              style={{ animationDelay: "0.15s" }}
            >
              <div className="px-3.5 py-1.5 rounded-full bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl border border-white/80 dark:border-white/[0.08] shadow-sm flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  Encrypted Private Silo
                </span>
              </div>
              <div className="px-3.5 py-1.5 rounded-full bg-white/70 dark:bg-white/[0.04] backdrop-blur-xl border border-white/80 dark:border-white/[0.08] shadow-sm flex items-center gap-1.5">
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
