"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getUserReminders } from "@/services/reminderService";
import { getHealthLogs } from "@/services/healthService";
import { getEmergencyProfile } from "@/services/emergencyService";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bot,
  Brain,
  CheckCircle2,
  Clock,
  FileText,
  HeartPulse,
  LineChart,
  MessageSquare,
  Microscope,
  Pill,
  Plus,
  ShieldCheck,
  Sparkles,
  Stethoscope,
} from "lucide-react";

interface Reminder {
  id: string;
  medicineName: string;
  dosage?: string;
  times: string[];
  takenTimes?: string[];
}

interface HealthLog {
  id?: string;
  type: string;
  value: string;
}

interface EmergencyProfile {
  bloodGroup?: string;
  allergies?: string;
  emergencyContact?: string;
}

const getTodayKey = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

const MODULE_ACCENTS = {
  blue: {
    glow: "from-blue-500/10 via-sky-500/5 to-transparent",
    iconBg: "bg-blue-500/10 dark:bg-blue-500/15 ring-1 ring-blue-500/20",
    iconText: "text-blue-600 dark:text-blue-400",
    hoverBorder: "hover:border-blue-500/30 dark:hover:border-blue-400/30",
    badge: "text-blue-600 dark:text-blue-400 bg-blue-500/10",
  },
  indigo: {
    glow: "from-indigo-500/10 via-violet-500/5 to-transparent",
    iconBg: "bg-indigo-500/10 dark:bg-indigo-500/15 ring-1 ring-indigo-500/20",
    iconText: "text-indigo-600 dark:text-indigo-400",
    hoverBorder: "hover:border-indigo-500/30 dark:hover:border-indigo-400/30",
    badge: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10",
  },
  emerald: {
    glow: "from-emerald-500/10 via-teal-500/5 to-transparent",
    iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15 ring-1 ring-emerald-500/20",
    iconText: "text-emerald-600 dark:text-emerald-400",
    hoverBorder: "hover:border-emerald-500/30 dark:hover:border-emerald-400/30",
    badge: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10",
  },
  violet: {
    glow: "from-violet-500/10 via-purple-500/5 to-transparent",
    iconBg: "bg-violet-500/10 dark:bg-violet-500/15 ring-1 ring-violet-500/20",
    iconText: "text-violet-600 dark:text-violet-400",
    hoverBorder: "hover:border-violet-500/30 dark:hover:border-violet-400/30",
    badge: "text-violet-600 dark:text-violet-400 bg-violet-500/10",
  },
  rose: {
    glow: "from-rose-500/10 via-pink-500/5 to-transparent",
    iconBg: "bg-rose-500/10 dark:bg-rose-500/15 ring-1 ring-rose-500/20",
    iconText: "text-rose-600 dark:text-rose-400",
    hoverBorder: "hover:border-rose-500/30 dark:hover:border-rose-400/30",
    badge: "text-rose-600 dark:text-rose-400 bg-rose-500/10",
  },
  amber: {
    glow: "from-amber-500/10 via-orange-500/5 to-transparent",
    iconBg: "bg-amber-500/10 dark:bg-amber-500/15 ring-1 ring-amber-500/20",
    iconText: "text-amber-600 dark:text-amber-400",
    hoverBorder: "hover:border-amber-500/30 dark:hover:border-amber-400/30",
    badge: "text-amber-600 dark:text-amber-400 bg-amber-500/10",
  },
} as const;

type AccentKey = keyof typeof MODULE_ACCENTS;

const DIAGNOSTIC_MODULES: {
  icon: React.ReactNode;
  title: string;
  tag: string;
  desc: string;
  route: string;
  accent: AccentKey;
}[] = [
  {
    icon: <FileText className="w-5 h-5" />,
    title: "Report Explainer",
    tag: "Lab AI",
    desc: "Translate complex lab panels and radiology reports into clear insights.",
    route: "/dashboard/report",
    accent: "blue",
  },
  {
    icon: <Stethoscope className="w-5 h-5" />,
    title: "Disease Predictor",
    tag: "Synthesis",
    desc: "Evaluate symptom patterns with hybrid bio-marker risk modeling.",
    route: "/dashboard/disease-predictor",
    accent: "indigo",
  },
  {
    icon: <Pill className="w-5 h-5" />,
    title: "Prescription Sync",
    tag: "Rx Scan",
    desc: "Digitize handwritten prescriptions into structured dosage schedules.",
    route: "/dashboard/prescription",
    accent: "emerald",
  },
  {
    icon: <MessageSquare className="w-5 h-5" />,
    title: "Virtual Consultation",
    tag: "24/7 Chat",
    desc: "Conversational clinical guidance tailored to your health context.",
    route: "/dashboard/chat",
    accent: "violet",
  },
  {
    icon: <Clock className="w-5 h-5" />,
    title: "Medicine Tracker",
    tag: "Adherence",
    desc: "Track daily doses, streak consistency, and timely reminders.",
    route: "/dashboard/reminders",
    accent: "rose",
  },
  {
    icon: <Microscope className="w-5 h-5" />,
    title: "Bio-Catalog",
    tag: "Pharmacology",
    desc: "Explore medication interactions, compositions, and safety notes.",
    route: "/dashboard/medicine",
    accent: "amber",
  },
];

export default function DashboardPage() {
  const { user } = useAuth();

  const [reminderCount, setReminderCount] = useState(0);
  const [latestWeight, setLatestWeight] = useState<string | null>(null);
  const [healthLogCount, setHealthLogCount] = useState(0);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [emergencyProfile, setEmergencyProfile] = useState<EmergencyProfile | null>(null);
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      if (!user) return;
      setDataLoading(true);
      try {
        const [reminderData, logs, emergency] = await Promise.all([
          getUserReminders(user.uid),
          getHealthLogs(user.uid, "weight"),
          getEmergencyProfile(user.uid),
        ]);

        const typedReminders = (reminderData || []) as Reminder[];
        setReminders(typedReminders);
        setReminderCount(typedReminders.length);

        const typedLogs = (logs || []) as HealthLog[];
        setHealthLogCount(typedLogs.length);
        setLatestWeight(typedLogs.length > 0 ? typedLogs[0].value : null);

        setEmergencyProfile((emergency as EmergencyProfile) || null);
      } catch (err) {
        console.error("Dashboard load error:", err);
      } finally {
        setDataLoading(false);
      }
    };
    loadData();
  }, [user]);

  const adherenceData = useMemo(() => {
    const today = getTodayKey();
    let totalDoses = 0;
    let takenToday = 0;
    reminders.forEach((reminder) => {
      const times = reminder.times || [];
      const takenTimes = reminder.takenTimes || [];
      totalDoses += times.length;
      takenToday += takenTimes.filter((t) => t.startsWith(today)).length;
    });
    const progressPercent =
      totalDoses === 0 ? 0 : Math.min(100, Math.round((takenToday / totalDoses) * 100));
    return { totalDoses, takenToday, progressPercent };
  }, [reminders]);

  const displayName = useMemo(() => {
    if (user?.displayName) return user.displayName.split(" ")[0];
    if (user?.email) {
      const prefix = user.email.split("@")[0];
      return prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
    return "Explorer";
  }, [user]);

  const secureUID = user?.uid ? user.uid.slice(0, 12).toUpperCase() : "SECURE-ID";
  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });

  // Circular progress ring math
  const ringRadius = 22;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (adherenceData.progressPercent / 100) * ringCircumference;

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-10 sm:pb-20">
      {/* ─── HERO COMMAND BANNER ─── */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-[2rem] md:rounded-[2.25rem] border border-white/80 dark:border-white/[0.09] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#070e1f]/80 backdrop-blur-2xl backdrop-saturate-150 p-4 sm:p-8 md:p-10 shadow-[0_24px_70px_-20px_rgba(37,99,235,0.14)] dark:shadow-[0_28px_80px_-20px_rgba(0,0,0,0.75)]">
        {/* Top specular highlight */}
        <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/60 dark:via-blue-400/40 to-transparent" />
        {/* Ambient corner glows */}
        <div className="pointer-events-none absolute -top-28 -right-24 w-96 h-96 rounded-full bg-gradient-to-br from-blue-500/20 via-indigo-500/15 to-transparent blur-3xl" />
        <div className="pointer-events-none absolute -bottom-28 -left-24 w-80 h-80 rounded-full bg-gradient-to-tr from-emerald-500/15 via-teal-500/10 to-transparent blur-3xl" />
        {/* Subtle dot matrix */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35] dark:opacity-[0.15]"
          style={{
            backgroundImage: "radial-gradient(rgba(100,116,139,0.22) 1px, transparent 1px)",
            backgroundSize: "24px 24px",
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-8">
          <div className="space-y-2.5 sm:space-y-4 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <span className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[10px] sm:text-[11px] font-bold tracking-wide shadow-sm shadow-emerald-500/5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                Clinical Core Online
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-white/80 dark:bg-white/[0.06] border border-slate-200/70 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 text-[10px] sm:text-[11px] font-semibold">
                {todayLabel}
              </span>
            </div>

            <div className="flex items-start sm:items-center gap-4">
              <div className="hidden sm:flex relative w-13 h-13 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-500 text-white items-center justify-center shadow-lg shadow-blue-600/30 shrink-0">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.12]">
                  {getGreeting()},{" "}
                  <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 bg-clip-text text-transparent">
                    {displayName}
                  </span>
                </h1>
                <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300/90 font-medium mt-1 sm:mt-1.5 leading-relaxed">
                  Your unified health command center — monitor medication adherence, vitals, and AI diagnostics in one place.
                </p>
              </div>
            </div>
          </div>

          {/* Right side: Core ID + Quick Actions */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3 shrink-0">
            <div className="px-3 py-2 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-md shadow-sm flex sm:block items-center justify-between">
              <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                Secure Core ID
              </p>
              <div className="flex items-center gap-1.5 sm:gap-2 sm:mt-1">
                <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" />
                <span className="text-[11px] sm:text-xs font-mono font-bold text-slate-800 dark:text-slate-200 tracking-wider">
                  {secureUID}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5">
              <Link
                href="/dashboard/chat"
                className="group/btn flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-600 bg-[length:200%_100%] hover:bg-right text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-300"
              >
                <Bot className="w-4 h-4" />
                Ask AI
              </Link>
              <Link
                href="/dashboard/health"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 sm:gap-2 px-4 py-2.5 sm:px-5 sm:py-3.5 rounded-xl sm:rounded-2xl bg-white/85 dark:bg-white/[0.06] border border-slate-200/80 dark:border-white/[0.1] text-slate-800 dark:text-white font-bold text-xs sm:text-sm hover:bg-white dark:hover:bg-white/[0.1] hover:border-blue-500/30 hover:-translate-y-0.5 transition-all shadow-sm"
              >
                <LineChart className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Log Vitals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── KPI METRIC BENTO ROW ─── */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-2.5 sm:gap-5">
        {/* 1. Adherence Ring */}
        <Link
          href="/dashboard/reminders"
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/70 dark:bg-[#080f1e]/75 backdrop-blur-xl p-3.5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-15px_rgba(16,185,129,0.2)] hover:border-emerald-500/35"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-2 sm:mb-4">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Today&apos;s Adherence
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400 group-hover:text-emerald-500 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </div>
          <div className="flex items-center justify-between gap-2 sm:gap-4">
            <div>
              {dataLoading ? (
                <div className="h-7 sm:h-9 w-14 sm:w-20 rounded-lg bg-slate-200/70 dark:bg-white/10 animate-pulse" />
              ) : (
                <div className="text-xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
                  {adherenceData.progressPercent}%
                </div>
              )}
              <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 sm:mt-1.5 leading-tight">
                {adherenceData.totalDoses === 0
                  ? "No doses scheduled"
                  : `${adherenceData.takenToday} of ${adherenceData.totalDoses} doses`}
              </p>
            </div>
            <div className="relative w-11 h-11 sm:w-14 sm:h-14 flex items-center justify-center shrink-0">
              <svg className="w-11 h-11 sm:w-14 sm:h-14 -rotate-90 drop-shadow-[0_0_8px_rgba(16,185,129,0.25)]" viewBox="0 0 56 56">
                <defs>
                  <linearGradient id="adherenceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-slate-200/80 dark:text-white/[0.08]"
                />
                <circle
                  cx="28"
                  cy="28"
                  r={ringRadius}
                  fill="none"
                  stroke="url(#adherenceGrad)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-700"
                />
              </svg>
              <CheckCircle2 className="w-4 h-4 text-emerald-500 absolute" />
            </div>
          </div>
        </Link>

        {/* 2. Active Reminders */}
        <Link
          href="/dashboard/reminders"
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/70 dark:bg-[#080f1e]/75 backdrop-blur-xl p-3.5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-15px_rgba(59,130,246,0.2)] hover:border-blue-500/35"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-blue-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-2 sm:mb-4">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Active Reminders
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-blue-500/10 ring-1 ring-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform shrink-0">
              <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          {dataLoading ? (
            <div className="h-7 sm:h-9 w-12 sm:w-16 rounded-lg bg-slate-200/70 dark:bg-white/10 animate-pulse" />
          ) : (
            <div className="text-xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {reminderCount}
            </div>
          )}
          <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 sm:mt-1.5 leading-tight">
            {reminderCount === 1 ? "Schedule active" : "Schedules active"}
          </p>
        </Link>

        {/* 3. Health Vitals */}
        <Link
          href="/dashboard/health"
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/70 dark:bg-[#080f1e]/75 backdrop-blur-xl p-3.5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-15px_rgba(99,102,241,0.2)] hover:border-indigo-500/35"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-2 sm:mb-4">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Latest Weight
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-indigo-500/10 ring-1 ring-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform shrink-0">
              <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          {dataLoading ? (
            <div className="h-7 sm:h-9 w-16 sm:w-24 rounded-lg bg-slate-200/70 dark:bg-white/10 animate-pulse" />
          ) : latestWeight ? (
            <div className="text-xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              {latestWeight}{" "}
              <span className="text-xs sm:text-base font-bold text-slate-400 dark:text-slate-500">kg</span>
            </div>
          ) : (
            <div className="text-lg sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
              Not logged
            </div>
          )}
          <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 sm:mt-1.5 leading-tight">
            {healthLogCount > 0
              ? `${healthLogCount} biometric ${healthLogCount === 1 ? "entry" : "entries"}`
              : "Tap to log vital"}
          </p>
        </Link>

        {/* 4. AI Predictor Hub */}
        <Link
          href="/dashboard/disease-predictor"
          className="group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/70 dark:bg-[#080f1e]/75 backdrop-blur-xl p-3.5 sm:p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-15px_rgba(139,92,246,0.2)] hover:border-violet-500/35"
        >
          <div className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
          <div className="flex items-center justify-between mb-2 sm:mb-4">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Diagnostic Core
            </span>
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-violet-500/10 ring-1 ring-violet-500/20 flex items-center justify-center text-violet-600 dark:text-violet-400 group-hover:scale-110 transition-transform shrink-0">
              <Brain className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
              Online
            </span>
            <span className="relative flex h-2 w-2 sm:h-2.5 sm:w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 sm:h-2.5 sm:w-2.5 bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.7)]" />
            </span>
          </div>
          <p className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 sm:mt-1.5 leading-tight">
            Symptom &amp; lab AI ready
          </p>
        </Link>
      </section>

      {/* ─── SPOTLIGHT PROTOCOL NODES ─── */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5 sm:gap-6">
        {/* AI Disease Predictor */}
        <div className="relative group overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 p-4 sm:p-8 md:p-9 flex flex-col justify-between sm:min-h-[268px] shadow-[0_20px_50px_-15px_rgba(79,70,229,0.4)] ring-1 ring-inset ring-white/25">
          {/* Decorative rings & glows */}
          <div className="pointer-events-none absolute -right-12 -bottom-12 w-60 h-60 rounded-full border border-white/15 group-hover:scale-110 transition-transform duration-700" />
          <div className="pointer-events-none absolute -right-4 -bottom-4 w-40 h-40 rounded-full border border-white/20 group-hover:scale-105 transition-transform duration-700" />
          <div className="pointer-events-none absolute top-0 right-0 w-72 h-72 bg-white/15 blur-3xl rounded-full -mr-20 -mt-20" />
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

          <div className="relative z-10 space-y-2.5 sm:space-y-3.5">
            <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              AI Clinical Synthesis
            </div>
            <div className="flex items-center gap-3 sm:gap-3.5 pt-0.5 sm:pt-1">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white text-indigo-600 flex items-center justify-center shadow-lg shadow-black/15 shrink-0 group-hover:scale-105 transition-transform">
                <Activity className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                Disease Predictor
              </h2>
            </div>
            <p className="text-blue-50/90 text-xs sm:text-sm font-medium leading-relaxed max-w-md">
              Run hybrid bio-marker analysis and symptom correlation to surface early risk insights and specialist recommendations.
            </p>
          </div>

          <div className="relative z-10 pt-4 sm:pt-6 flex items-center justify-between gap-3 sm:gap-4">
            <span className="text-[11px] sm:text-xs font-semibold text-white/80">
              Non-diagnostic guidance
            </span>
            <Link
              href="/dashboard/disease-predictor"
              className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-white text-indigo-700 font-bold text-xs sm:text-sm shadow-lg shadow-black/15 hover:scale-[1.03] active:scale-[0.98] transition-transform shrink-0"
            >
              Initiate Bio-Sync
              <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </Link>
          </div>
        </div>

        {/* Emergency Protocol Card (Configured vs Setup State) */}
        {emergencyProfile ? (
          <div className="relative group overflow-hidden rounded-2xl sm:rounded-[2rem] bg-gradient-to-br from-rose-600 via-red-600 to-orange-600 p-4 sm:p-8 md:p-9 flex flex-col justify-between sm:min-h-[268px] shadow-[0_20px_50px_-15px_rgba(225,29,72,0.4)] ring-1 ring-inset ring-white/25">
            <div className="pointer-events-none absolute -right-12 -bottom-12 w-60 h-60 rounded-full border border-white/15 group-hover:scale-110 transition-transform duration-700" />
            <div className="pointer-events-none absolute top-0 right-0 w-72 h-72 bg-white/15 blur-3xl rounded-full -mr-20 -mt-20" />
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/50 to-transparent" />

            <div className="relative z-10 space-y-2.5 sm:space-y-3.5">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                <HeartPulse className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Rapid Response Ready
              </div>
              <div className="flex items-center gap-3 sm:gap-3.5 pt-0.5 sm:pt-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-white text-rose-600 flex items-center justify-center shadow-lg shadow-black/15 shrink-0 group-hover:scale-105 transition-transform">
                  <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div>
                  <h2 className="text-xl sm:text-3xl font-black text-white tracking-tight">
                    Emergency Card
                  </h2>
                  <p className="text-rose-100/85 text-[11px] sm:text-xs font-mono font-semibold mt-0.5">
                    ID: {user?.uid ? user.uid.slice(0, 10).toUpperCase() : "AUTH-REF"}
                  </p>
                </div>
              </div>
              <p className="text-rose-50/90 text-xs sm:text-sm font-medium leading-relaxed max-w-md">
                Instant QR-accessible medical profile with critical blood group, allergy alerts, and emergency contacts.
              </p>
            </div>

            <div className="relative z-10 pt-4 sm:pt-6 flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-[11px] sm:text-xs font-bold">
                  Blood: {emergencyProfile.bloodGroup || "N/A"}
                </span>
                {emergencyProfile.allergies && (
                  <span className="hidden sm:inline-flex px-3.5 py-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white text-xs font-semibold max-w-[160px] truncate">
                    Allergy: {emergencyProfile.allergies}
                  </span>
                )}
              </div>
              <Link
                href="/dashboard/emergency"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-white text-rose-600 font-bold text-xs sm:text-sm shadow-lg shadow-black/15 hover:scale-[1.03] active:scale-[0.98] transition-transform"
              >
                Open Card
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="relative group overflow-hidden rounded-2xl sm:rounded-[2rem] border border-rose-500/25 dark:border-rose-500/25 ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-gradient-to-br from-rose-50/90 via-white/85 to-orange-50/75 dark:from-rose-950/40 dark:via-[#080f1e]/85 dark:to-orange-950/30 backdrop-blur-xl p-4 sm:p-8 md:p-9 flex flex-col justify-between sm:min-h-[268px] shadow-xl">
            <div className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-rose-500/10 blur-3xl" />
            <div className="relative z-10 space-y-2.5 sm:space-y-3.5">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider">
                <HeartPulse className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                Action Recommended
              </div>
              <div className="flex items-center gap-3 sm:gap-3.5 pt-0.5 sm:pt-1">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/25 shrink-0">
                  <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <h2 className="text-xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                  Emergency Card
                </h2>
              </div>
              <p className="text-slate-600 dark:text-slate-300/90 text-xs sm:text-sm font-medium leading-relaxed max-w-md">
                Set up your scannable emergency medical ID with blood group, allergies, and ICE contacts for rapid first-responder access.
              </p>
            </div>

            <div className="relative z-10 pt-4 sm:pt-6 flex items-center justify-end">
              <Link
                href="/dashboard/emergency"
                className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-rose-600 to-orange-600 hover:opacity-95 text-white font-bold text-xs sm:text-sm shadow-lg shadow-rose-600/25 hover:scale-[1.03] active:scale-[0.98] transition-all"
              >
                <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                Configure Emergency ID
              </Link>
            </div>
          </div>
        )}
      </section>

      {/* ─── TODAY'S MEDICATION SCHEDULE PREVIEW ─── */}
      <section className="rounded-2xl sm:rounded-[2rem] border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/70 dark:bg-[#080f1e]/75 backdrop-blur-xl p-4 sm:p-6 md:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5">
          <div className="flex items-center gap-3 sm:gap-3.5">
            <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl bg-rose-500/10 ring-1 ring-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
              <Pill className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-lg font-extrabold text-slate-900 dark:text-white">
                Today&apos;s Medication Schedule
              </h3>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium">
                {reminders.length > 0
                  ? `${adherenceData.takenToday} of ${adherenceData.totalDoses} scheduled doses completed today`
                  : "Stay consistent by adding your daily prescriptions"}
              </p>
            </div>
          </div>
          <Link
            href="/dashboard/reminders"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-blue-500/10 hover:bg-blue-500/15 text-[11px] sm:text-xs font-bold text-blue-600 dark:text-blue-400 transition-colors self-start sm:self-center"
          >
            {reminders.length > 0 ? "Manage schedule" : "Add reminder"}
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {reminders.length > 0 && adherenceData.totalDoses > 0 && (
          <div className="mb-5">
            <div className="h-2 w-full rounded-full bg-slate-200/70 dark:bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 transition-all duration-700"
                style={{ width: `${adherenceData.progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {reminders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reminders.slice(0, 3).map((rem) => {
              const today = getTodayKey();
              const takenCount = (rem.takenTimes || []).filter((t) =>
                t.startsWith(today)
              ).length;
              const totalCount = rem.times?.length || 0;
              const allDone = totalCount > 0 && takenCount >= totalCount;

              return (
                <Link
                  key={rem.id}
                  href="/dashboard/reminders"
                  className="group flex flex-col justify-between gap-3 p-4 rounded-2xl bg-white/85 dark:bg-white/[0.03] border border-slate-200/75 dark:border-white/[0.07] hover:border-blue-500/35 hover:shadow-md transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {rem.medicineName}
                      </p>
                      {rem.dosage && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                          {rem.dosage}
                        </p>
                      )}
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        allDone
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {allDone ? "Completed" : `${takenCount}/${totalCount} taken`}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(rem.times || []).slice(0, 4).map((time, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-lg bg-slate-100/90 dark:bg-white/[0.06] text-[11px] font-mono font-semibold text-slate-600 dark:text-slate-300"
                      >
                        {time}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-5 rounded-2xl border border-dashed border-slate-300/80 dark:border-white/[0.12] bg-white/45 dark:bg-white/[0.02]">
            <p className="text-sm text-slate-600 dark:text-slate-400 font-medium text-center sm:text-left">
              No active medication reminders yet. Create a schedule to track daily adherence.
            </p>
            <Link
              href="/dashboard/reminders"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:opacity-95 text-white text-xs font-bold shadow-md shadow-blue-600/20 transition-all shrink-0"
            >
              <Plus className="w-4 h-4" />
              New Reminder
            </Link>
          </div>
        )}
      </section>

      {/* ─── DIAGNOSTIC MODULES MATRIX ─── */}
      <section className="space-y-3.5 sm:space-y-6">
        <div className="flex items-center gap-3 sm:gap-4 px-1">
          <h3 className="text-[11px] sm:text-xs font-black text-slate-500 dark:text-slate-400 uppercase tracking-[0.2em] sm:tracking-[0.25em] whitespace-nowrap">
            Diagnostic Modules
          </h3>
          <div className="h-px w-full bg-gradient-to-r from-slate-300/80 via-slate-200/40 to-transparent dark:from-white/15 dark:via-white/5" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-5">
          {DIAGNOSTIC_MODULES.map((feature) => {
            const accent = MODULE_ACCENTS[feature.accent];
            return (
              <Link
                key={feature.route + feature.title}
                href={feature.route}
                className={`group relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/70 dark:bg-[#080f1e]/75 backdrop-blur-xl p-4 sm:p-6 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${accent.hoverBorder}`}
              >
                <div
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-300`}
                />
                <div className="relative z-10 flex flex-col justify-between h-full gap-2.5 sm:gap-4">
                  <div className="flex items-start justify-between gap-3">
                    <div
                      className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 shadow-sm ${accent.iconBg} ${accent.iconText}`}
                    >
                      {feature.icon}
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${accent.badge}`}
                      >
                        {feature.tag}
                      </span>
                      <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
                    </div>
                  </div>

                  <div>
                    <h4 className="font-extrabold text-slate-900 dark:text-white text-base tracking-tight mb-1.5">
                      {feature.title}
                    </h4>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
