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
    <div className="w-full py-5 bg-white/60 dark:bg-white/[0.02] backdrop-blur-xl border-y border-slate-200/70 dark:border-white/[0.06] overflow-hidden">
      <div className="flex whitespace-nowrap animate-marquee">
        {[...items, ...items].map((text, i) => (
          <div key={i} className="flex items-center gap-10 md:gap-14 mx-5 md:mx-7">
            <span className="text-[11px] md:text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-[0.22em] uppercase">
              {text}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500/40 flex-shrink-0" />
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
        className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
      >
        <span className="text-base md:text-lg font-semibold text-slate-900 dark:text-slate-100">
          {title}
        </span>
        <ChevronDown
          className={`w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0 transition-transform duration-300 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="px-6 pb-6 text-sm md:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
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
      { threshold: 0.1 }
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
            ? "top-3 max-w-[92%] md:max-w-4xl rounded-2xl md:rounded-full shadow-[0_14px_40px_-10px_rgba(37,99,235,0.16)] dark:shadow-[0_18px_50px_-12px_rgba(0,0,0,0.7)]"
            : "top-5 max-w-[95%] md:max-w-6xl rounded-2xl md:rounded-full shadow-[0_10px_35px_-10px_rgba(15,23,42,0.08)] dark:shadow-[0_14px_40px_-12px_rgba(0,0,0,0.55)]"
        } border border-white/80 dark:border-white/[0.1] ring-1 ring-inset ring-white/50 dark:ring-white/[0.05] backdrop-blur-2xl backdrop-saturate-150 bg-white/80 dark:bg-[#060d1f]/80`}
      >
        {/* Top specular hairline */}
        <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 dark:via-blue-400/35 to-transparent" />

        <div
          className={`px-4 md:px-6 flex items-center justify-between gap-4 transition-all duration-300 ${
            scrolled ? "py-2" : "py-2.5 md:py-3"
          }`}
        >
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="relative flex items-center justify-center">
              <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-blue-500/25 via-indigo-500/20 to-emerald-400/25 blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <img
                src="/logo.png"
                alt="CareCompass"
                className="relative w-8 h-8 md:w-9 md:h-9 transition-transform duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_10px_rgba(59,130,246,0.35)]"
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg md:text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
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
            className="hidden md:flex items-center gap-1 p-1 rounded-full bg-slate-100/75 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.07] shadow-inner shadow-slate-900/[0.02]"
          >
            {["Modules", "Protocol", "Security", "FAQ"].map((item) => {
              const id = item.toLowerCase();
              const isActive = activeSection === id;
              return (
                <a
                  key={item}
                  href={`#${id}`}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide transition-all duration-200 ${
                    isActive
                      ? "bg-white dark:bg-white/12 text-blue-600 dark:text-blue-300 shadow-sm shadow-slate-900/5 ring-1 ring-slate-200/70 dark:ring-white/10"
                      : "text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06]"
                  }`}
                >
                  {item}
                </a>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-9 h-9 md:w-10 md:h-10 rounded-full border border-slate-200/80 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] flex items-center justify-center hover:scale-105 hover:border-blue-500/30 hover:shadow-md hover:shadow-blue-500/10 active:scale-95 transition-all cursor-pointer group"
            >
              {isDark ? (
                <Moon className="w-4 h-4 text-blue-400 transition-transform duration-300 group-hover:-rotate-12" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500 transition-transform duration-300 group-hover:rotate-45" />
              )}
            </button>

            {user ? (
              <Link
                href="/dashboard"
                className="group/cta px-4 md:px-5 py-2 md:py-2.5 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-white dark:via-slate-100 dark:to-white text-white dark:text-slate-900 rounded-full font-semibold text-xs md:text-sm shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 inline-flex items-center gap-1.5"
              >
                Dashboard
                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="hidden sm:inline-flex px-4 py-2 rounded-full text-xs md:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-300 hover:bg-slate-100/80 dark:hover:bg-white/[0.06] transition-all"
                >
                  Log in
                </Link>
                <Link
                  href="/auth/signup"
                  className="hidden sm:inline-flex group/cta px-4 md:px-5 py-2 md:py-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-[length:200%_100%] hover:bg-right text-white rounded-full font-semibold text-xs md:text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300 items-center gap-1.5"
                >
                  Get Started
                  <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover/cta:translate-x-0.5" />
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileMenu(!mobileMenu)}
              aria-label="Toggle mobile menu"
              className="md:hidden w-9 h-9 rounded-full border border-slate-200 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.05] flex items-center justify-center hover:border-blue-500/30 transition-colors cursor-pointer"
            >
              {mobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Subtle Scroll Progress Line */}
        {scrolled && (
          <div className="h-[2px] w-full bg-slate-200/40 dark:bg-white/[0.04]">
            <div
              className="h-full bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-400 transition-[width] duration-150 ease-out"
              style={{ width: `${scrollProgress}%` }}
            />
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenu && (
          <div className="md:hidden border-t border-slate-200/70 dark:border-white/[0.08] px-5 py-5 space-y-4 bg-white/95 dark:bg-[#060d1f]/95 backdrop-blur-2xl rounded-b-2xl">
            <div className="grid grid-cols-2 gap-2">
              {["Modules", "Protocol", "Security", "FAQ"].map((item) => {
                const id = item.toLowerCase();
                const isActive = activeSection === id;
                return (
                  <a
                    key={item}
                    href={`#${id}`}
                    onClick={() => setMobileMenu(false)}
                    className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-300 border border-blue-200/70 dark:border-blue-500/25"
                        : "text-slate-700 dark:text-slate-200 bg-slate-100/60 dark:bg-white/[0.04] hover:bg-slate-100 dark:hover:bg-white/[0.08]"
                    }`}
                  >
                    {item}
                  </a>
                );
              })}
            </div>
            <div className="h-px bg-slate-200/80 dark:bg-white/10" />
            <div className="flex flex-col gap-2.5">
              {user ? (
                <Link
                  href="/dashboard"
                  onClick={() => setMobileMenu(false)}
                  className="w-full py-3 rounded-full bg-gradient-to-r from-slate-900 to-slate-800 dark:from-white dark:to-slate-100 text-white dark:text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 shadow-md"
                >
                  Open Dashboard <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth/login"
                    onClick={() => setMobileMenu(false)}
                    className="w-full py-2.5 rounded-full border border-slate-200 dark:border-white/15 font-semibold text-sm text-center text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.05] transition-colors"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/auth/signup"
                    onClick={() => setMobileMenu(false)}
                    className="w-full py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm text-center shadow-lg shadow-blue-600/25"
                  >
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* ─── HERO SECTION ─── */}
      <section className="relative px-6 pt-32 md:pt-40 pb-14 md:pb-20">
        <div className="max-w-5xl mx-auto text-center">
          <div className="animate-fade-in-up inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-blue-400/25 text-xs font-semibold text-blue-700 dark:text-blue-300 shadow-sm backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-blue-500 animate-badge-pulse" />
            <span>AI-Powered Health Intelligence Platform</span>
          </div>

          <h1 className="animate-fade-in-up stagger-1 text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] text-slate-900 dark:text-white mb-6">
            Your Health, Decoded with{" "}
            <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent animate-gradient-shift">
              Clinical Clarity.
            </span>
          </h1>

          <p className="animate-fade-in-up stagger-2 text-base md:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Translate complex lab reports, simplify prescriptions, monitor vitals, and prepare for doctor visits—all in
            one private, Gemini-powered health companion.
          </p>

          <div className="animate-fade-in-up stagger-3 flex flex-col sm:flex-row justify-center items-center gap-4">
            {user ? (
              <Link
                href="/dashboard"
                className="w-full sm:w-auto group bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-2xl text-base font-semibold shadow-lg shadow-blue-600/25 btn-liquid transition-all flex items-center justify-center gap-2.5"
              >
                <span>Open Health Hub</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/signup"
                  className="w-full sm:w-auto group bg-blue-600 hover:bg-blue-700 text-white px-7 py-3.5 rounded-2xl text-base font-semibold shadow-lg shadow-blue-600/25 btn-liquid transition-all flex items-center justify-center gap-2.5"
                >
                  <span>Start Free Account</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="/auth/login"
                  className="w-full sm:w-auto px-7 py-3.5 rounded-2xl border border-slate-300/80 dark:border-white/[0.12] bg-white/70 dark:bg-white/[0.03] hover:bg-white dark:hover:bg-white/[0.07] text-base font-semibold transition-all text-center backdrop-blur-md"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>

          <div className="animate-fade-in-up stagger-4 mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-slate-400">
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
      <section className="px-4 md:px-6 pb-20 md:pb-28">
        <div ref={addRevealRef} className="reveal max-w-5xl mx-auto">
          <DashboardPreview />
        </div>
      </section>

      <TrustMarquee />

      {/* ─── CORE INTELLIGENCE MODULES ─── */}
      <section id="modules" className="px-6 py-20 md:py-28 max-w-7xl mx-auto">
        <div ref={addRevealRef} className="reveal text-center max-w-3xl mx-auto mb-14 md:mb-20">
          <span className="inline-flex items-center gap-2 mb-4 px-3.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 uppercase tracking-widest">
            Intelligence Modules
          </span>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-5">
            Six Specialized{" "}
            <span className="bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 bg-clip-text text-transparent">
              Clinical Engines
            </span>
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-base md:text-lg leading-relaxed">
            Every module works together to turn scattered lab PDFs, prescriptions, and daily vitals into clear,
            actionable health intelligence.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {fullFeatures.map((f, i) => (
            <div
              key={f.title}
              ref={addRevealRef}
              className={`reveal stagger-${(i % 3) + 1} group relative rounded-3xl p-7 bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl shadow-sm hover:shadow-xl hover:shadow-blue-500/5 hover:-translate-y-1.5 hover:border-blue-500/30 transition-all duration-300 flex flex-col justify-between`}
            >
              <div>
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${f.gradient} flex items-center justify-center mb-6 shadow-md text-white group-hover:scale-105 transition-transform`}
                >
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2.5">{f.title}</h3>
                <p className="text-sm md:text-[15px] text-slate-600 dark:text-slate-400 leading-relaxed mb-6">
                  {f.description}
                </p>
              </div>

              <div className="space-y-2.5 pt-4 border-t border-slate-200/60 dark:border-white/[0.06]">
                {f.highlights.map((h) => (
                  <div
                    key={h}
                    className="flex items-center gap-2.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS (3-STEP PROTOCOL) ─── */}
      <section
        id="protocol"
        className="py-20 md:py-28 px-6 bg-white/60 dark:bg-white/[0.015] border-y border-slate-200/70 dark:border-white/[0.06]"
      >
        <div className="max-w-6xl mx-auto">
          <div ref={addRevealRef} className="reveal text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3 block">
              How It Works
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
              From Raw Report to Clarity in Seconds
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10">
            {/* Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-11 left-[18%] right-[18%] h-px bg-gradient-to-r from-blue-500/20 via-indigo-500/40 to-emerald-500/20" />

            {protocolSteps.map((s, i) => (
              <div
                key={s.title}
                ref={addRevealRef}
                className={`reveal stagger-${i + 1} relative text-center p-6 rounded-3xl bg-white/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]`}
              >
                <div className="relative w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center mb-6 shadow-lg shadow-blue-600/20 text-white">
                  {s.icon}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] font-bold flex items-center justify-center shadow">
                    0{i + 1}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2.5">{s.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── SECURITY & COMPLIANCE ─── */}
      <section id="security" className="py-20 md:py-28 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div ref={addRevealRef} className="reveal">
            <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-widest mb-3 block">
              Fortress Architecture
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white mb-5">
              Private by Design. Built for Sensitive Health Data.
            </h2>
            <p className="text-base md:text-lg text-slate-600 dark:text-slate-400 leading-relaxed mb-10">
              Your medical records belong to you. Every upload and biometric log is isolated per user account,
              encrypted in transit and at rest, and never sold to third parties.
            </p>
            <div className="grid grid-cols-2 gap-4">
              {complianceStats.map((s) => (
                <div
                  key={s.label}
                  className="p-5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] shadow-sm"
                >
                  <div className="text-2xl md:text-3xl font-bold text-blue-600 dark:text-blue-400 mb-1">
                    {s.label}
                  </div>
                  <div className="text-xs font-medium text-slate-600 dark:text-slate-400">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div ref={addRevealRef} className="reveal stagger-2 relative">
            <div className="absolute -inset-4 bg-gradient-to-tr from-blue-500/15 to-emerald-500/15 blur-3xl rounded-full -z-10" />
            <div className="rounded-3xl bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-2xl p-6 md:p-10 shadow-xl space-y-6">
              {securityPillars.map((item) => (
                <div
                  key={item.label}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.02] border border-slate-200/60 dark:border-white/[0.05]"
                >
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${item.bgClass}`}>
                    {item.icon}
                  </div>
                  <div>
                    <div className="text-base font-bold text-slate-900 dark:text-white">{item.label}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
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
      <section className="py-12 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {mainStats.map((s) => (
            <div
              key={s.l}
              className="text-center p-6 md:p-8 rounded-2xl bg-white/75 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl"
            >
              <div className="text-3xl md:text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-400 dark:to-emerald-400 bg-clip-text text-transparent mb-1.5">
                {s.v}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {s.l}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── FAQ SECTION ─── */}
      <section id="faq" className="py-20 md:py-28 px-6">
        <div className="max-w-3xl mx-auto">
          <div ref={addRevealRef} className="reveal text-center mb-12">
            <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-widest mb-3 block">
              Common Questions
            </span>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-4">
            {faqs.map((f) => (
              <AccordionItem key={f.q} title={f.q} content={f.a} />
            ))}
          </div>
        </div>
      </section>

      {/* ─── FINAL CTA ─── */}
      <section className="px-4 md:px-6 py-16 md:py-24">
        <div
          ref={addRevealRef}
          className="reveal relative max-w-6xl mx-auto overflow-hidden rounded-3xl md:rounded-[2.5rem] shadow-2xl"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-600 animate-gradient-shift" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(255,255,255,0.22),transparent_65%)]" />
          <div className="relative z-10 px-6 py-14 md:px-16 md:py-24 text-center flex flex-col items-center">
            <h2 className="text-3xl md:text-5xl font-extrabold text-white tracking-tight mb-5 max-w-2xl">
              Take Control of Your Health Timeline Today
            </h2>
            <p className="text-blue-50/90 text-base md:text-lg mb-10 max-w-2xl leading-relaxed">
              Create your private CareCompass hub in seconds—decode your next lab report, track vitals, and keep your
              Emergency ID ready wherever you go.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href={user ? "/dashboard" : "/auth/signup"}
                className="bg-white text-slate-900 hover:bg-blue-50 px-8 py-4 rounded-2xl text-base font-bold shadow-xl hover:scale-[1.02] active:scale-95 transition-all inline-flex items-center justify-center gap-2"
              >
                <span>{user ? "Go to Dashboard" : "Create Free Account"}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/about"
                className="px-8 py-4 rounded-2xl border border-white/30 bg-white/10 hover:bg-white/20 text-white text-base font-semibold backdrop-blur-md transition-all"
              >
                Learn More
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="relative mt-16 border-t border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#030712]/60 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 md:px-10 pt-14 pb-10">
          {/* Newsletter / Updates */}
          <div className="mb-14 p-6 md:p-10 rounded-3xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] flex flex-col lg:flex-row items-center justify-between gap-6 shadow-sm">
            <div className="max-w-lg text-center lg:text-left">
              <h3 className="text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-1.5">
                Stay Updated on Clinical AI
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Receive product updates, new diagnostic-support modules, and privacy enhancements.
              </p>
            </div>
            <form onSubmit={handleSubscribe} className="w-full lg:w-[400px]">
              {subscribed ? (
                <div className="flex items-center justify-center lg:justify-start gap-2 px-5 py-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-sm font-semibold">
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
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* 4-Column Compact Footer Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
            <div className="space-y-3">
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
                <li><Link href="/dashboard/report" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Report Explainer</Link></li>
                <li><Link href="/dashboard/disease-predictor" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Disease Predictor</Link></li>
                <li><Link href="/dashboard/reminders" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Medicine &amp; Reminders</Link></li>
                <li><Link href="/dashboard/chat" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">AI Health Chat</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
                Platform
              </h4>
              <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
                <li><Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About CareCompass</Link></li>
                <li><a href="#security" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Security Architecture</a></li>
                <li><a href="#protocol" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">How It Works</a></li>
                <li><a href="#faq" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">FAQ</a></li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-3">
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
const fullFeatures = [
  {
    icon: <FileText className="w-6 h-6" />,
    title: "Report Explainer",
    description:
      "Upload lab PDFs or scanned images and receive clear, plain-language explanations of every biomarker and reference range.",
    highlights: ["Tesseract OCR + PDF parsing", "Biomarker status mapping", "Doctor-ready PDF exports"],
    gradient: "from-emerald-500 to-teal-600",
  },
  {
    icon: <Pill className="w-6 h-6" />,
    title: "Prescription Simplifier",
    description:
      "Decode handwritten or complex prescriptions into structured medication schedules with dosage and timing clarity.",
    highlights: ["Automated medicine extraction", "Dosage & meal timing", "Smart reminder sync"],
    gradient: "from-violet-500 to-indigo-600",
  },
  {
    icon: <Brain className="w-6 h-6" />,
    title: "Disease Predictor",
    description:
      "Describe symptoms to explore potential related conditions, risk factors, and recommended medical specialist types.",
    highlights: ["Gemini-powered reasoning", "Specialist referral guidance", "Non-diagnostic guardrails"],
    gradient: "from-blue-500 to-indigo-600",
  },
  {
    icon: <Activity className="w-6 h-6" />,
    title: "Vitals Analytics",
    description:
      "Log blood pressure, glucose, weight, and heart rate over time with interactive charts and AI-generated trend summaries.",
    highlights: ["Interactive Recharts graphs", "Automated trend detection", "Historical health timeline"],
    gradient: "from-cyan-500 to-blue-600",
  },
  {
    icon: <Stethoscope className="w-6 h-6" />,
    title: "Medicine Describer",
    description:
      "Look up any medication to understand its therapeutic purpose, common side effects, precautions, and usage notes.",
    highlights: ["Instant drug lookup", "Side-effect breakdown", "Plain-language pharmacology"],
    gradient: "from-rose-500 to-pink-600",
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: "Emergency ID Card",
    description:
      "Generate a digital emergency medical card with blood group, allergies, and emergency contacts—instantly shareable via QR.",
    highlights: ["Scannable QR code", "Allergies & blood group", "One-tap responder view"],
    gradient: "from-amber-500 to-orange-600",
  },
];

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
