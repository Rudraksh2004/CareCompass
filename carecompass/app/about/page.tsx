"use client";

import React from "react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import {
  ChevronLeft,
  ShieldCheck,
  HeartPulse,
  Dna,
  Globe,
  Github,
  Linkedin,
  Sun,
  Moon,
  Sparkles,
  Bot,
  Microscope,
  Bell,
  FileText,
  ArrowRight,
  Lock,
  Zap,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

const CAPABILITIES = [
  {
    title: "AI Health Chat",
    desc: "Structured, non-diagnostic clinical insights with file & image analysis.",
    icon: Bot,
    color: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    title: "Disease Predictor",
    desc: "Multi-vector triage combining symptoms, vitals, and regional context.",
    icon: Microscope,
    color: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
  {
    title: "Reports & Prescriptions",
    desc: "Turn complex lab values and handwritten prescriptions into plain language.",
    icon: FileText,
    color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    title: "Reminders & Emergency ID",
    desc: "Daily dose tracking paired with a scannable QR medical ID card.",
    icon: Bell,
    color: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
];

export default function AboutPage() {
  const { theme, mounted, toggleTheme } = useTheme();
  const { user } = useAuth();
  const router = useRouter();

  const hubLink = user ? "/dashboard" : "/";

  return (
    <div className="min-h-screen text-slate-900 dark:text-slate-100 selection:bg-blue-500/20">
      {/* ─── NAVIGATION ─── */}
      <nav className="fixed top-0 w-full z-50 border-b border-white/70 dark:border-white/[0.08] backdrop-blur-2xl bg-white/70 dark:bg-[#030712]/70 px-4 md:px-8 py-2.5 sm:py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 md:gap-8">
            <button
              onClick={() => router.back()}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 rounded-xl bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <Link href={hubLink} className="flex items-center gap-2.5 group">
              <div className="p-1.5 rounded-xl bg-gradient-to-tr from-blue-500/10 via-indigo-500/10 to-emerald-500/10 border border-white/70 dark:border-white/[0.08]">
                <img
                  src="/logo.png"
                  alt="CareCompass Logo"
                  className="w-6 h-6 object-contain transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <span className="text-base md:text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-600 to-emerald-500 dark:from-white dark:via-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">
                CareCompass
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={hubLink}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-md shadow-blue-600/20 hover:opacity-95 transition-all"
            >
              <span>{user ? "Dashboard" : "Get Started"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="w-10 h-10 rounded-xl bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.1] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-sm cursor-pointer"
            >
              {mounted && theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* ─── HERO SECTION ─── */}
      <section className="relative pt-24 sm:pt-32 md:pt-40 pb-10 sm:pb-16 md:pb-24 px-4 sm:px-6 overflow-hidden">
        <div className="pointer-events-none absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[360px] bg-gradient-to-r from-blue-500/15 via-indigo-500/10 to-emerald-500/15 blur-[120px] rounded-full -z-10" />

        <div className="max-w-4xl mx-auto text-center space-y-4 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-[10px] sm:text-[11px] font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-emerald-500" />
            <span>About CareCompass</span>
          </div>

          <h1 className="text-3xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] text-slate-900 dark:text-white">
            Clarity for every{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
              health decision.
            </span>
          </h1>

          <p className="text-sm sm:text-base md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto font-medium leading-relaxed">
            CareCompass brings lab reports, prescriptions, medication adherence, AI health guidance, and emergency readiness together in one private, intelligent companion.
          </p>
        </div>
      </section>

      {/* ─── CORE VISION & TRUST ─── */}
      <section className="py-8 sm:py-12 md:py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-12 gap-6 sm:gap-8 md:gap-10 items-center">
          <div className="lg:col-span-7 space-y-4 sm:space-y-6">
            <div className="space-y-2 sm:space-y-3">
              <span className="text-xs font-bold uppercase tracking-widest text-blue-600 dark:text-blue-400">
                Our Mission
              </span>
              <h2 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Bridging the gap between clinical data and everyday understanding.
              </h2>
              <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                Healthcare records are often fragmented and full of complex terminology. CareCompass empowers patients with structured, easy-to-understand AI insights while keeping medical control firmly in their hands.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div className="glass-refraction p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-white/[0.03] border border-white/80 dark:border-white/[0.08] shadow-sm space-y-2 sm:space-y-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 font-extrabold text-xs">
                  01
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Clinical Precision
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Powered by Google Gemini models to synthesize lab reports, symptoms, and prescriptions with clarity.
                </p>
              </div>

              <div className="glass-refraction p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-white/[0.03] border border-white/80 dark:border-white/[0.08] shadow-sm space-y-2 sm:space-y-3">
                <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-extrabold text-xs">
                  02
                </div>
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  Privacy First
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  User-scoped health records and secure cloud storage designed so your personal data stays yours.
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="pointer-events-none absolute -inset-4 bg-gradient-to-br from-blue-500/15 to-emerald-500/15 blur-3xl rounded-full opacity-70" />
            <div className="glass-refraction relative rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-5 sm:p-7 md:p-8 shadow-xl space-y-4 sm:space-y-6">
              <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/50 to-transparent" />
              {[
                {
                  icon: ShieldCheck,
                  title: "Responsible AI Design",
                  desc: "Educational, non-diagnostic guidance that always encourages qualified physician consultation.",
                  accent: "text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/20",
                },
                {
                  icon: Dna,
                  title: "Multi-Modal Understanding",
                  desc: "Analyzes text, PDF lab reports, and prescription images in one unified workspace.",
                  accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
                },
                {
                  icon: Globe,
                  title: "Instant Emergency Access",
                  desc: "Scannable QR Medical ID cards make critical vitals and allergies available in seconds.",
                  accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4">
                    <div
                      className={`w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0 ${item.accent}`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ─── PLATFORM CAPABILITIES ─── */}
      <section className="py-8 sm:py-12 md:py-16 px-4 sm:px-6 max-w-6xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10 space-y-1.5 sm:space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-600 dark:text-emerald-400">
            Unified Suite
          </span>
          <h2 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Everything you need for daily health clarity
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {CAPABILITIES.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="glass-refraction p-4 sm:p-6 rounded-2xl sm:rounded-3xl bg-white/75 dark:bg-[#060d1f]/75 border border-white/80 dark:border-white/[0.08] backdrop-blur-xl shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all duration-300 space-y-2 sm:space-y-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center ${cap.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {cap.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {cap.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── PROJECT ARCHITECT (RUDRAKSH GANGULY) ─── */}
      <section className="py-10 sm:py-16 md:py-24 px-4 sm:px-6 relative">
        <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[360px] bg-blue-600/10 blur-[140px] rounded-full -z-10" />

        <div className="max-w-4xl mx-auto">
          <div className="glass-refraction relative overflow-hidden rounded-2xl sm:rounded-3xl bg-white/80 dark:bg-[#060d1f]/80 backdrop-blur-2xl border border-white/85 dark:border-white/[0.09] shadow-[0_28px_80px_-15px_rgba(15,23,42,0.14)] dark:shadow-[0_32px_90px_-15px_rgba(0,0,0,0.75)] p-5 sm:p-8 md:p-12">
            <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />

            <div className="flex flex-col md:flex-row items-center gap-5 sm:gap-8 md:gap-12">
              {/* Photo */}
              <div className="relative shrink-0 group/photo">
                <div className="absolute -inset-2 rounded-full bg-gradient-to-tr from-blue-600 via-indigo-500 to-emerald-500 opacity-30 blur-lg group-hover/photo:opacity-55 transition-opacity duration-500" />
                <div className="relative w-32 h-32 sm:w-44 sm:h-44 md:w-56 md:h-56 rounded-full p-1 bg-gradient-to-br from-blue-600 via-indigo-500 to-emerald-500 shadow-2xl">
                  <div className="w-full h-full rounded-full overflow-hidden bg-slate-900">
                    <img
                      src="/rudraksh.JPG"
                      alt="Rudraksh Ganguly"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover/photo:scale-105"
                    />
                  </div>
                </div>
              </div>

              {/* Bio */}
              <div className="flex-1 text-center md:text-left space-y-4">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  Creator &amp; Lead Architect
                </div>

                <div>
                  <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Rudraksh Ganguly
                  </h2>
                  <p className="text-sm md:text-base font-semibold text-blue-600 dark:text-blue-400 mt-1">
                    Full Stack Web Developer
                  </p>
                </div>

                <p className="text-sm md:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  &ldquo;CareCompass was engineered for absolute data clarity — building an intelligent, trustworthy health companion that empowers people to understand their medical information with confidence.&rdquo;
                </p>

                <div className="flex items-center justify-center md:justify-start gap-3 pt-2">
                  {[
                    {
                      icon: <Github className="w-4 h-4" />,
                      href: "https://github.com/Rudraksh2004",
                      label: "GitHub",
                    },
                    {
                      icon: <Linkedin className="w-4 h-4" />,
                      href: "https://www.linkedin.com/in/rudraksh-ganguly-411a39328/",
                      label: "LinkedIn",
                    },
                    {
                      icon: (
                        <svg
                          className="w-4 h-4"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          viewBox="0 0 24 24"
                        >
                          <rect
                            x="2"
                            y="2"
                            width="20"
                            height="20"
                            rx="5"
                            ry="5"
                          />
                          <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                      ),
                      href: "https://www.instagram.com/__ninja18__/",
                      label: "Instagram",
                    },
                  ].map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/90 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.1] text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/40 hover:-translate-y-0.5 transition-all shadow-sm"
                    >
                      {social.icon}
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CORE VALUES SECTION ─── */}
      <section className="py-10 sm:py-16 md:py-24 px-4 sm:px-6 relative overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-700 to-emerald-700 text-white">
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-emerald-400/20 blur-3xl" />

        <div className="relative z-10 max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-7 sm:mb-12 space-y-1.5 sm:space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-blue-200">
              Our Principles
            </span>
            <h2 className="text-2xl sm:text-3xl md:text-5xl font-extrabold tracking-tight">
              Built on three core pillars
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 sm:gap-6">
            {[
              {
                icon: Lock,
                title: "Data Ownership",
                desc: "Your medical records, prescriptions, and emergency profile belong strictly to you.",
              },
              {
                icon: HeartPulse,
                title: "Clinical Clarity",
                desc: "Transforming complex medical terminology into clear, actionable everyday guidance.",
              },
              {
                icon: Zap,
                title: "Instant Intelligence",
                desc: "Fast, structured AI analysis when you need answers about reports or symptoms.",
              },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="p-4 sm:p-7 rounded-2xl sm:rounded-3xl bg-white/10 backdrop-blur-xl border border-white/20 space-y-2 sm:space-y-3 hover:bg-white/15 transition-all"
                >
                  <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-lg font-extrabold">{v.title}</h3>
                  <p className="text-sm text-blue-100/90 leading-relaxed">
                    {v.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── FOOTER CTA ─── */}
      <footer className="py-14 px-6 border-t border-slate-200/70 dark:border-white/[0.08] text-center space-y-5">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
          CareCompass AI Health Companion
        </p>
        <div>
          <Link
            href={hubLink}
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs md:text-sm shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 transition-all"
          >
            <span>{user ? "Return to Dashboard" : "Back to Home"}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </footer>
    </div>
  );
}
