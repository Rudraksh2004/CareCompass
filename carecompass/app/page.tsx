"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useTheme } from "@/context/ThemeContext";
import { useAuth } from "@/context/AuthContext";
import DashboardPreview from "@/components/landing/DashboardPreview";
import {
  Menu,
  X,
  Shield,
  Brain,
  Activity,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Lock,
  Sparkles,
  Search,
  FileText,
  Sun,
  Moon,
  Pill,
  Stethoscope,
  Upload,
  Database,
  Globe,
  ChevronDown,
  Linkedin,
  Github,
  Send,
  FileCheck2,
  HeartHandshake,
  QrCode,
  ShieldAlert,
} from "lucide-react";

/* ─── Trust Marquee ─── */
const TrustMarquee = () => {
  const items = [
    "HIPAA-ALIGNED ARCHITECTURE",
    "END-TO-END ENCRYPTED",
    "GOOGLE GEMINI AI",
    "OCR LAB PARSING",
    "PRIVACY-FIRST SILOS",
    "NON-DIAGNOSTIC CLARITY",
    "QR EMERGENCY ID",
  ];
  return (
    <div className="w-full py-3.5 sm:py-5 bg-white/60 dark:bg-white/[0.02] backdrop-blur-xl border-y border-slate-200/70 dark:border-white/[0.06] overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...items, ...items].map((text, i) => (
          <div key={i} className="flex items-center gap-6 sm:gap-10 md:gap-14 mx-3 sm:mx-5 md:mx-7">
            <span className="text-[10px] sm:text-[11px] md:text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-[0.22em] uppercase">
              {text}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500/45 flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ─── FAQ Accordion ─── */
const AccordionItem = ({ title, content }: { title: string; content: string }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-white/[0.03] backdrop-blur-xl overflow-hidden transition-all duration-300 hover:border-blue-500/30">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full px-5 py-4 sm:px-6 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
      >
        <span className="text-sm sm:text-base md:text-lg font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </span>
        <span
          className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${
            open
              ? "bg-blue-600 text-white rotate-180"
              : "bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-400"
          }`}
        >
          <ChevronDown className="w-4 h-4" />
        </span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-5 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
            {content}
          </p>
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  const { theme, toggleTheme, mounted } = useTheme();
  const { user } = useAuth();
  const isDark = mounted ? theme === "dark" : false;

  const [mobileMenu, setMobileMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [navVisible, setNavVisible] = useState(true);
  const [activeSection, setActiveSection] = useState<string>("");
  const [scrollProgress, setScrollProgress] = useState(0);
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const lastScrollYRef = useRef(0);
  const revealRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    const sectionIds = ["modules", "protocol", "security", "faq"];

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setScrolled(currentScrollY > 40);
      if (currentScrollY > lastScrollYRef.current && currentScrollY > 220) {
        setNavVisible(false);
      } else {
        setNavVisible(true);
      }
      lastScrollYRef.current = currentScrollY;

      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setScrollProgress(docHeight > 0 ? Math.min(100, Math.max(0, (currentScrollY / docHeight) * 100)) : 0);

      if (currentScrollY < 320) {
        setActiveSection("");
        return;
      }

      const probeY = currentScrollY + 180;
      let currentActive = "";
      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= probeY) {
          currentActive = id;
        }
      }
      setActiveSection(currentActive);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.08 }
    );
    revealRefs.current.forEach((el) => el && observer.observe(el));

    return () => {
      window.removeEventListener("scroll", handleScroll);
      observer.disconnect();
    };
  }, []);

  const addRevealRef = (el: HTMLDivElement | null) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <div className="relative isolate min-h-screen text-slate-900 dark:text-slate-100 overflow-x-hidden transition-colors duration-500">
      {/* ─── FLOATING NAVBAR ─── */}
      <header
        className={`fixed left-0 right-0 mx-auto z-50 overflow-hidden transition-all duration-500 ease-out ${
          navVisible ? "translate-y-0 opacity-100" : "-translate-y-28 opacity-0"
        } ${
          scrolled
            ? "top-2.5 sm:top-3 max-w-[94%] md:max-w-5xl rounded-2xl md:rounded-full shadow-[0_14px_40px_-10px_rgba(37,99,235,0.16)] dark:shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)]"
            : "top-3 sm:top-5 max-w-[95%] md:max-w-6xl rounded-2xl md:rounded-full shadow-[0_10px_35px_-10px_rgba(15,23,42,0.08)] dark:shadow-[0_14px_40px_-12px_rgba(0,0,0,0.55)]"
        } border border-white/80 dark:border-white/[0.1] ring-1 ring-inset ring-white/50 dark:ring-white/[0.05] backdrop-blur-2xl backdrop-saturate-150 bg-white/80 dark:bg-[#060d1f]/80`}
      >
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 dark:via-blue-400/35 to-transparent" />

        <div
          className={`px-3.5 sm:px-4 md:px-6 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300 ${
            scrolled ? "py-1.5 sm:py-2" : "py-2 sm:py-2.5 md:py-3"
          }`}
        >
          <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group shrink-0">
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-blue-500/25 via-indigo-500/20 to-emerald-400/25 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <img
                src="/logo.png"
                alt="CareCompass"
                className="relative w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-base sm:text-lg md:text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
                CareCompass
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                AI
              </span>
            </div>
          </Link>

          <nav
            aria-label="Primary Navigation"
            className="hidden md:flex items-center gap-0.5 lg:gap-1 p-1 rounded-full bg-slate-100/75 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] shrink-0"
          >
            {["Modules", "Protocol", "Security", "FAQ"].map((item) => {
              const id = item.toLowerCase();
              const isActive = activeSection === id;
              return (
                <a
                  key={item}
                  href={`#${id}`}
                  className={`relative px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap transition-all duration-200 ${
                    isActive
                      ? "bg-white dark:bg-white/12 text-blue-600 dark:text-blue-300 shadow-sm ring-1 ring-slate-200/70 dark:ring-white/10"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {item}
                </a>
              );
            })}
            <Link
              href="/about"
              className="px-2.5 lg:px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wide whitespace-nowrap text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06] transition-all duration-200"
            >
              About
            </Link>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-8 h-8 sm:w-9 sm:h-9 md:w-10 md:h-10 rounded-full border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] flex items-center justify-center hover:scale-105 hover:border-blue-500/30 active:scale-95 transition-all cursor-pointer group shrink-0"
            >
              {isDark ? (
                <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-blue-400 transition-transform duration-300 group-hover:-rotate-12" />
              ) : (
                <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-500 transition-transform duration-300 group-hover:rotate-45" />
              )}
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="group/cta px-3.5 sm:px-4 md:px-5 py-1.5 sm:py-2 md:py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-full font-semibold text-xs md:text-sm whitespace-nowrap shrink-0 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 inline-flex items-center gap-1.5"
              >
                Dashboard
                <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="hidden sm:inline-flex items-center px-3 lg:px-4 py-2 rounded-full text-xs md:text-sm font-semibold whitespace-nowrap shrink-0 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.06] transition-all"
                >
                  Log in
                </Link>
                <Link
                  href="/auth/signup"
                  className="hidden sm:inline-flex group/cta px-3.5 lg:px-5 py-2 md:py-2.5 bg-slate-900 dark:bg-white text-white dark:text-slate-950 rounded-full font-semibold text-xs md:text-sm whitespace-nowrap shrink-0 shadow-lg hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 items-center gap-1.5"
                >
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle mobile menu"
              className="md:hidden w-8 h-8 sm:w-9 sm:h-9 rounded-full border border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] flex items-center justify-center hover:border-blue-500/30 transition-colors cursor-pointer"
            >
              {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {scrolled && (
          <div className="h-[2px] w-full bg-slate-200/40 dark:bg-white/[0.04]">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-[width] duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        )}

        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200/70 dark:border-white/[0.08] px-4 py-3.5 space-y-3 bg-white/95 dark:bg-[#060d1f]/95 backdrop-blur-2xl rounded-b-2xl">
            <div className="grid grid-cols-2 gap-1.5">
              {["Modules", "Protocol", "Security", "FAQ"].map((item) => {
                const id = item.toLowerCase();
                const isActive = activeSection === id;
                return (
                  <a
                    key={item}
                    href={`#${id}`}
                    onClick={() => setMobileMenu(false)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-200/70 dark:border-blue-500/25"
                        : "text-slate-700 dark:text-slate-200 bg-slate-100/60 dark:bg-white/[0.04]"
                    }`}
                  >
                    {item}
                  </a>
                );
              })}
            </div>
            <Link
              href="/about"
              onClick={() => setMobileMenu(false)}
              className="block w-full px-3 py-2 rounded-xl text-xs font-semibold text-center text-slate-700 dark:text-slate-200 bg-slate-100/60 dark:bg-white/[0.04]"
            >
              About CareCompass
            </Link>
            <div className="h-px bg-slate-200/80 dark:bg-white/10" />
            <div className="flex gap-2">
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenu(false)}
                  className="w-full py-2.5 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs flex items-center justify-center gap-2 shadow-md"
                >
                  Open Dashboard <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileMenu(false)}
                    className="flex-1 py-2 rounded-full border border-slate-200 dark:border-white/15 font-semibold text-xs text-center text-slate-700 dark:text-slate-200"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/signup"
                    onClick={() => setMobileMenu(false)}
                    className="flex-1 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold text-xs text-center shadow-lg"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ─── HERO SECTION ─── */}
      <section className="relative px-4 sm:px-6 pt-28 sm:pt-36 md:pt-44 pb-10 sm:pb-16 md:pb-20">
        <div className="max-w-5xl mx-auto text-center">
          <div className="animate-fade-in-up inline-flex items-center gap-2 mb-5 sm:mb-7 px-3.5 py-1.5 rounded-full bg-white/85 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.12] text-[11px] sm:text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm backdrop-blur-md">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>Gemini-Powered Personal Health Intelligence</span>
            <span className="hidden sm:inline-flex items-center gap-1 pl-2 border-l border-slate-200 dark:border-white/10 text-blue-600 dark:text-blue-400">
              v2.0 <Sparkles className="w-3 h-3" />
            </span>
          </div>

          <h1 className="animate-fade-in-up stagger-1 text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-[-0.03em] leading-[1.05] text-slate-900 dark:text-white mb-5 sm:mb-6 text-balance">
            Your Health, Decoded with{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent animate-gradient-shift">
              Clinical Clarity.
            </span>
          </h1>

          <p className="animate-fade-in-up stagger-2 text-sm sm:text-lg md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-7 sm:mb-10 leading-relaxed text-balance">
            Translate complex lab reports, simplify prescriptions, monitor vitals, and prepare for doctor visits—all in
            one private, AI-powered health companion.
          </p>

          <div className="animate-fade-in-up stagger-3 flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4">
            {user ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto group bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold shadow-xl shadow-slate-900/15 dark:shadow-white/10 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5"
              >
                <span>Open Health Hub</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/signup"
                  className="w-full sm:w-auto group bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 px-7 py-3.5 rounded-full text-sm sm:text-base font-semibold shadow-xl shadow-slate-900/15 dark:shadow-white/10 transition-all flex items-center justify-center gap-2 hover:-translate-y-0.5"
                >
                  <span>Start Free Account</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#modules"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-full border border-slate-300/80 dark:border-white/[0.14] bg-white/75 dark:bg-white/[0.04] hover:bg-white dark:hover:bg-white/[0.08] text-sm sm:text-base font-semibold transition-all text-center backdrop-blur-md"
                >
                  Explore Modules
                </a>
              </>
            )}
          </div>

          <div className="animate-fade-in-up stagger-4 mt-6 sm:mt-9 flex flex-wrap items-center justify-center gap-x-5 sm:gap-x-7 gap-y-2 text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> Informational &amp; non-diagnostic
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-blue-500" /> Encrypted private storage
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileCheck2 className="w-3.5 h-3.5 text-indigo-500" /> PDF &amp; OCR report support
            </span>
          </div>
        </div>
      </section>

      {/* ─── INTERACTIVE DASHBOARD PREVIEW ─── */}
      <section className="px-3 sm:px-4 md:px-6 pb-14 sm:pb-24 md:pb-28">
        <div ref={addRevealRef} className="reveal max-w-5xl mx-auto">
          <DashboardPreview />
        </div>
      </section>

      <TrustMarquee />

      {/* ─── BENTO GRID: CORE INTELLIGENCE MODULES ─── */}
      <section id="modules" className="px-4 sm:px-6 py-16 sm:py-24 md:py-32 max-w-7xl mx-auto">
        <div ref={addRevealRef} className="reveal text-center max-w-3xl mx-auto mb-10 sm:mb-16">
          <span className="inline-flex items-center gap-2 mb-3.5 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
            Intelligence Suite
          </span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 dark:text-white mb-4">
            Six Specialized{" "}
            <span className="bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">
              Clinical Engines
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base md:text-lg leading-relaxed">
            Every module works together to turn scattered lab PDFs, prescriptions, and daily vitals into clear,
            actionable health intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 sm:gap-5">
          {/* Featured Bento 1: Report Explainer */}
          <div
            ref={addRevealRef}
            className="reveal lg:col-span-3 bento-card p-6 sm:p-8 flex flex-col justify-between group overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md">
                  <FileText className="w-5 h-5" />
                </div>
                <Link
                  href={user ? "/dashboard/report" : "/auth/signup"}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                >
                  Open Module <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Report Explainer
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                Upload lab PDFs or scanned images and receive clear, plain-language explanations of every biomarker and
                reference range.
              </p>
            </div>

            {/* Mini Inline Preview */}
            <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 dark:text-slate-200">HbA1c • 5.4%</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  Optimal
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-white/10 overflow-hidden">
                <div className="h-full w-3/5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                <span>Tesseract OCR + PDF</span>
                <span>Doctor-ready export</span>
              </div>
            </div>
          </div>

          {/* Featured Bento 2: Vitals Analytics */}
          <div
            ref={addRevealRef}
            className="reveal stagger-1 lg:col-span-3 bento-card p-6 sm:p-8 flex flex-col justify-between group overflow-hidden"
          >
            <div>
              <div className="flex items-center justify-between gap-4 mb-5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
                  <Activity className="w-5 h-5" />
                </div>
                <Link
                  href={user ? "/dashboard/health" : "/auth/signup"}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                >
                  Open Module <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-2">
                Vitals Analytics
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                Log blood pressure, glucose, weight, and heart rate over time with interactive charts and AI-generated
                trend summaries.
              </p>
            </div>

            {/* Mini Sparkline Preview */}
            <div className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-semibold text-slate-700 dark:text-slate-200">118/76 mmHg</span>
                <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">-4% trend</span>
              </div>
              <svg viewBox="0 0 240 42" className="w-full h-10 overflow-visible">
                <path
                  d="M0 30 C30 24, 55 34, 85 22 C115 10, 145 22, 175 16 C205 10, 220 14, 240 8"
                  fill="none"
                  stroke="#06b6d4"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <circle cx="240" cy="8" r="3.5" fill="#06b6d4" />
              </svg>
            </div>
          </div>

          {/* Standard Bento 3: Prescription Simplifier */}
          <div
            ref={addRevealRef}
            className="reveal lg:col-span-2 bento-card p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
                  <Pill className="w-5 h-5" />
                </div>
                <Link
                  href={user ? "/dashboard/prescription" : "/auth/signup"}
                  className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                  aria-label="Open Prescription Simplifier"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Prescription Simplifier</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Decode handwritten or complex prescriptions into structured medication schedules with dosage and timing
                clarity.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Dosage &amp; meal timing sync</span>
            </div>
          </div>

          {/* Standard Bento 4: Disease Predictor */}
          <div
            ref={addRevealRef}
            className="reveal stagger-1 lg:col-span-2 bento-card p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
                  <Brain className="w-5 h-5" />
                </div>
                <Link
                  href={user ? "/dashboard/disease-predictor" : "/auth/signup"}
                  className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                  aria-label="Open Disease Predictor"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Disease Predictor</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Describe symptoms to explore potential related conditions, risk factors, and recommended medical
                specialist types.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Non-diagnostic specialist guidance</span>
            </div>
          </div>

          {/* Standard Bento 5: Medicine Describer */}
          <div
            ref={addRevealRef}
            className="reveal stagger-2 lg:col-span-2 bento-card p-6 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white shadow-md">
                  <Stethoscope className="w-5 h-5" />
                </div>
                <Link
                  href={user ? "/dashboard/medicine" : "/auth/signup"}
                  className="text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors"
                  aria-label="Open Medicine Describer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </Link>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">Medicine Describer</h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                Look up any medication to understand its therapeutic purpose, common side effects, precautions, and
                usage notes.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-200/70 dark:border-white/[0.06] flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>Plain-language pharmacology</span>
            </div>
          </div>

          {/* Wide Spotlight Bento 6: Emergency ID Card */}
          <div
            ref={addRevealRef}
            className="reveal lg:col-span-6 relative overflow-hidden rounded-3xl border border-slate-800/80 dark:border-white/[0.1] bg-gradient-to-br from-slate-900 via-[#0d1526] to-rose-950/80 text-white p-6 sm:p-8 md:p-10 shadow-xl"
          >
            <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-rose-500/20 blur-3xl" />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="max-w-2xl space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/30 text-rose-300 text-xs font-semibold">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  First-Responder Ready
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Digital Emergency Medical ID Card
                </h3>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  Generate a scannable QR medical pass with your blood group, allergies, chronic conditions, and
                  one-tap emergency contact—accessible 24/7 even from a lock screen.
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="p-3 rounded-2xl bg-white text-slate-900 shadow-xl">
                  <QrCode className="w-14 h-14" strokeWidth={1.6} />
                </div>
                <Link
                  href={user ? "/dashboard/emergency" : "/auth/signup"}
                  className="px-5 py-3 rounded-full bg-white text-slate-900 hover:bg-rose-50 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-all hover:-translate-y-0.5 shadow-lg"
                >
                  Create ID Card
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── HOW IT WORKS (3-STEP PROTOCOL) ─── */}
      <section
        id="protocol"
        className="py-16 sm:py-24 md:py-28 px-4 sm:px-6 bg-white/60 dark:bg-white/[0.015] border-y border-slate-200/70 dark:border-white/[0.06]"
      >
        <div className="max-w-6xl mx-auto">
          <div ref={addRevealRef} className="reveal text-center max-w-2xl mx-auto mb-10 sm:mb-16">
            <span className="text-[11px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2.5 block">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 dark:text-white">
              From Raw Report to Clarity in Seconds
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-8">
            <div className="hidden md:block absolute top-14 left-[18%] right-[18%] h-px bg-gradient-to-r from-blue-500/20 via-indigo-500/45 to-emerald-500/20" />

            {protocolSteps.map((s, i) => (
              <div
                key={s.title}
                ref={addRevealRef}
                className={`reveal stagger-${i + 1} bento-card relative text-left md:text-center p-6 sm:p-7 flex md:block items-start gap-4`}
              >
                <div className="relative w-12 h-12 sm:w-16 sm:h-16 md:mx-auto rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center md:mb-6 shadow-lg shadow-blue-600/20 text-white shrink-0">
                  {s.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] font-bold flex items-center justify-center shadow">
                    0{i + 1}
                  </span>
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                    {s.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {s.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECURITY & COMPLIANCE ─── */}
      <section id="security" className="py-16 sm:py-24 md:py-28 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          <div ref={addRevealRef} className="reveal">
            <span className="text-[11px] sm:text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-3 block">
              Fortress Architecture
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 dark:text-white mb-4">
              Private by Design. Built for Sensitive Health Data.
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-8">
              Your medical records belong to you. Every upload and biometric log is isolated per user account,
              encrypted in transit and at rest, and never sold to third parties.
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {complianceStats.map((s) => (
                <div
                  key={s.label}
                  className="p-4 sm:p-5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] shadow-sm"
                >
                  <div className="text-xl sm:text-2xl md:text-3xl font-extrabold text-blue-600 dark:text-blue-400 mb-1 tabular-nums">
                    {s.label}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div ref={addRevealRef} className="reveal stagger-2 relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/15 to-emerald-500/15 blur-3xl rounded-full -z-10" />
            <div className="rounded-3xl bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-2xl p-5 sm:p-8 shadow-xl space-y-4">
              {securityPillars.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05]"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${item.bgClass}`}>
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">{item.label}</div>
                    <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                      {item.desc}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ─── STATS BAR ─── */}
      <section className="py-8 sm:py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
          {mainStats.map((s) => (
            <div
              key={s.l}
              className="text-center p-5 sm:p-7 rounded-2xl bg-white/75 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl"
            >
              <div className="text-2xl sm:text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent mb-1.5 tabular-nums">
                {s.v}
              </div>
              <div className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FAQ SECTION ─── */}
      <section id="faq" className="py-16 sm:py-24 md:py-28 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto">
          <div ref={addRevealRef} className="reveal text-center mb-8 sm:mb-12">
            <span className="text-[11px] sm:text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-2.5 block">
              Common Questions
            </span>
            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.025em] text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-3 sm:space-y-4">
            {faqs.map((f) => (
              <AccordionItem key={f.q} title={f.q} content={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="px-3 sm:px-4 md:px-6 py-12 sm:py-18 md:py-24">
        <div
          ref={addRevealRef}
          className="reveal relative max-w-6xl mx-auto overflow-hidden rounded-3xl md:rounded-[2.5rem] border border-slate-800/80 dark:border-white/10 bg-slate-950 text-white shadow-2xl"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600/35 via-indigo-600/25 to-emerald-500/30" />
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.08) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          />
          <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-16 md:px-16 md:py-24 text-center flex flex-col items-center">
            <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-[-0.025em] mb-4 max-w-2xl">
              Take Control of Your Health Timeline Today
            </h2>
            <p className="text-slate-300 text-sm sm:text-base md:text-lg mb-8 max-w-2xl leading-relaxed">
              Create your private CareCompass hub in seconds—decode your next lab report, track vitals, and keep your
              Emergency ID ready wherever you go.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link
                href={user ? "/dashboard" : "/auth/signup"}
                className="bg-white text-slate-950 hover:bg-blue-50 px-8 py-4 rounded-full text-sm sm:text-base font-bold shadow-xl hover:scale-[1.02] active:scale-95 transition-all inline-flex items-center justify-center gap-2"
              >
                <span>{user ? "Go to Dashboard" : "Create Free Account"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="px-8 py-4 rounded-full border border-white/25 bg-white/10 hover:bg-white/15 text-white text-sm sm:text-base font-semibold backdrop-blur-md transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="relative mt-10 sm:mt-16 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#030712]/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-10 pt-10 sm:pt-14 pb-8 sm:pb-10">
          {/* Newsletter */}
          <div className="mb-10 sm:mb-14 p-5 sm:p-8 md:p-10 rounded-3xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] flex flex-col lg:flex-row items-center justify-between gap-5 shadow-sm">
            <div className="max-w-lg text-center lg:text-left">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-1">
                Stay Updated on Clinical AI
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Receive product updates, new diagnostic-support modules, and privacy enhancements.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="w-full lg:w-[400px]">
              {subscribed ? (
                <div className="flex items-center justify-center lg:justify-start gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs sm:text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  You&apos;re subscribed to CareCompass updates.
                </div>
              ) : (
                <div className="relative flex items-center">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address..."
                    className="w-full bg-slate-50 dark:bg-white/[0.04] border border-slate-200 dark:border-white/[0.1] rounded-2xl pl-4 pr-14 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-slate-900 dark:text-white placeholder-slate-400"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 hover:opacity-90 flex items-center justify-center transition-opacity cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </form>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8">
            <div className="col-span-2 lg:col-span-1 space-y-3">
              <div className="flex items-center gap-2.5">
                <img src="/logo.png" alt="CareCompass" className="w-8 h-8" />
                <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
                  CareCompass
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
                Empowering everyday health decisions with clear, non-diagnostic AI insights powered by Google Gemini.
              </p>
              <div className="flex items-center gap-2 pt-0.5">
                {[
                  {
                    label: "X / Social",
                    icon: (
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.494h2.039L6.486 3.24H4.298l13.311 17.407z" />
                      </svg>
                    ),
                    href: "https://www.instagram.com/__ninja18__/",
                  },
                  {
                    label: "LinkedIn",
                    icon: <Linkedin className="w-3.5 h-3.5" />,
                    href: "https://www.linkedin.com/in/rudraksh-ganguly-411a39328/",
                  },
                  {
                    label: "GitHub",
                    icon: <Github className="w-3.5 h-3.5" />,
                    href: "https://github.com/Rudraksh2004",
                  },
                ].map((soc) => (
                  <a
                    key={soc.label}
                    href={soc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={soc.label}
                    className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/30 transition-all shadow-sm"
                  >
                    {soc.icon}
                  </a>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                Modules
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <li>
                  <Link href="/dashboard/report" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    Report Explainer
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/disease-predictor"
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Disease Predictor
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dashboard/reminders"
                    className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    Medicine &amp; Reminders
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/chat" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    AI Health Chat
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <li>
                  <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    About CareCompass
                  </Link>
                </li>
                <li>
                  <a href="#security" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    Security Architecture
                  </a>
                </li>
                <li>
                  <a href="#protocol" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#faq" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 lg:col-span-1">
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2.5">
                Important Notice
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                CareCompass is an informational health companion only. It does not provide medical diagnoses or replace
                professional clinical advice. Always consult a qualified physician.
              </p>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              © {new Date().getFullYear()} CareCompass. All rights reserved.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
              </span>
              All AI Modules Operational
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ─── DATA ─── */
const protocolSteps = [
  {
    icon: <Upload className="w-7 h-7" />,
    title: "Upload or Log",
    description: "Drop in a lab report PDF, prescription photo, or log your daily vitals securely in seconds.",
  },
  {
    icon: <Search className="w-7 h-7" />,
    title: "AI Synthesis",
    description: "OCR and Google Gemini extract medical terms, cross-check ranges, and structure key insights.",
  },
  {
    icon: <HeartHandshake className="w-7 h-7" />,
    title: "Actionable Clarity",
    description: "Review plain-language summaries, track trends, and export clean reports for your physician.",
  },
];

const complianceStats = [
  { label: "AES-256", desc: "Encrypted data in transit & at rest" },
  { label: "Isolated", desc: "Per-user Firestore data silos" },
  { label: "Zero Sale", desc: "Never shared with advertisers" },
  { label: "24/7", desc: "Instant QR Emergency ID access" },
];

const securityPillars = [
  {
    icon: <Lock className="w-6 h-6" />,
    label: "End-to-End Encrypted Transit",
    desc: "All report uploads, AI queries, and biometric logs travel over TLS-secured channels.",
    bgClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  },
  {
    icon: <Database className="w-6 h-6" />,
    label: "User-Isolated Data Silos",
    desc: "Authenticated Firebase rules ensure your health timeline is strictly scoped to your account.",
    bgClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
  },
  {
    icon: <Globe className="w-6 h-6" />,
    label: "Transparent Non-Diagnostic Guardrails",
    desc: "Designed to inform and empower conversations with your doctor—never to replace clinical care.",
    bgClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  },
];

const mainStats = [
  { v: "6+", l: "AI Health Modules" },
  { v: "100%", l: "Private User Silos" },
  { v: "OCR", l: "PDF & Image Parsing" },
  { v: "24/7", l: "Emergency QR Access" },
];

const faqs = [
  {
    q: "Is CareCompass a medical diagnostic tool?",
    a: "No. CareCompass is an informational AI health companion designed to help you understand medical reports, prescriptions, and health trends. It does not provide medical diagnoses and should never replace professional medical advice.",
  },
  {
    q: "How is my medical data stored and protected?",
    a: "Your records are stored in user-isolated Firebase Firestore instances with encrypted transit. We never sell or share your personal health information with third parties or insurers.",
  },
  {
    q: "Can I share my decoded reports with my doctor?",
    a: "Yes. You can export clean summaries and use your digital Emergency ID QR code to share critical health information during consultations or emergencies.",
  },
  {
    q: "What AI engine powers CareCompass?",
    a: "CareCompass uses Google Gemini AI combined with client-side OCR (Tesseract.js) and PDF parsing (pdfjs-dist) to turn raw clinical documents into structured, plain-language insights.",
  },
];
