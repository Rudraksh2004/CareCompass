"use client";

import React, { useState } from "react";
import {
  FileText,
  Activity,
  Pill,
  Shield,
  Sparkles,
  Lock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  QrCode,
  HeartPulse,
  Droplets,
  Clock,
  ChevronRight,
  Check,
  ShieldAlert,
} from "lucide-react";

type TabId = "report" | "vitals" | "rx" | "emergency";
type VitalMetricId = "bp" | "hr" | "glucose";

interface TabItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  accent: string;
}

const TABS: TabItem[] = [
  {
    id: "report",
    label: "Report Explainer",
    shortLabel: "Reports",
    icon: <FileText className="w-4 h-4" />,
    accent: "text-blue-500",
  },
  {
    id: "vitals",
    label: "Vitals Analytics",
    shortLabel: "Vitals",
    icon: <Activity className="w-4 h-4" />,
    accent: "text-cyan-500",
  },
  {
    id: "rx",
    label: "Rx Simplifier",
    shortLabel: "Rx",
    icon: <Pill className="w-4 h-4" />,
    accent: "text-violet-500",
  },
  {
    id: "emergency",
    label: "Emergency ID",
    shortLabel: "ID Card",
    icon: <Shield className="w-4 h-4" />,
    accent: "text-rose-500",
  },
];

const BIOMARKERS = [
  {
    id: "hba1c",
    name: "HbA1c",
    value: "5.4%",
    range: "Ref: 4.0–5.6%",
    status: "Optimal",
    tone: "emerald" as const,
    percent: 62,
    note: "Your 3-month average blood sugar control is solidly within the optimal non-diabetic range.",
  },
  {
    id: "ldl",
    name: "LDL Cholesterol",
    value: "118 mg/dL",
    range: "Ref: <100 mg/dL",
    status: "Borderline",
    tone: "amber" as const,
    percent: 76,
    note: "Mildly above the <100 mg/dL target. Soluble fiber, omega-3 intake, and regular cardio can help lower this.",
  },
  {
    id: "vitd",
    name: "Vitamin D (25-OH)",
    value: "24 ng/mL",
    range: "Ref: 30–100 ng/mL",
    status: "Low",
    tone: "rose" as const,
    percent: 28,
    note: "Slightly below the 30 ng/mL sufficiency threshold. Ask your clinician about Vitamin D3 supplementation.",
  },
];

const VITAL_TRENDS: Record<
  VitalMetricId,
  {
    label: string;
    delta: string;
    deltaTone: string;
    path: string;
    area: string;
    endY: number;
    stroke: string;
    gradId: string;
  }
> = {
  bp: {
    label: "Systolic BP Trend (14 Days)",
    delta: "-4% vs prior period",
    deltaTone: "text-emerald-600 dark:text-emerald-400",
    path: "M0 55 C40 48, 70 62, 110 46 C150 30, 185 44, 225 38 C265 32, 310 26, 355 30 L400 24",
    area: "M0 55 C40 48, 70 62, 110 46 C150 30, 185 44, 225 38 C265 32, 310 26, 355 30 L400 24 L400 90 L0 90 Z",
    endY: 24,
    stroke: "#3b82f6",
    gradId: "vitalsGradBp",
  },
  hr: {
    label: "Resting Heart Rate (14 Days)",
    delta: "-2 bpm baseline",
    deltaTone: "text-cyan-600 dark:text-cyan-400",
    path: "M0 44 C45 50, 85 38, 130 42 C175 46, 210 30, 260 34 C305 38, 350 28, 400 26",
    area: "M0 44 C45 50, 85 38, 130 42 C175 46, 210 30, 260 34 C305 38, 350 28, 400 26 L400 90 L0 90 Z",
    endY: 26,
    stroke: "#06b6d4",
    gradId: "vitalsGradHr",
  },
  glucose: {
    label: "Fasting Glucose (14 Days)",
    delta: "Steady 92–96 mg/dL",
    deltaTone: "text-emerald-600 dark:text-emerald-400",
    path: "M0 38 C40 34, 80 48, 125 40 C170 32, 215 36, 265 28 C315 24, 355 32, 400 28",
    area: "M0 38 C40 34, 80 48, 125 40 C170 32, 215 36, 265 28 C315 24, 355 32, 400 28 L400 90 L0 90 Z",
    endY: 28,
    stroke: "#10b981",
    gradId: "vitalsGradGl",
  },
};

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState<TabId>("report");
  const [selectedMarker, setSelectedMarker] = useState<string>("hba1c");
  const [activeVital, setActiveVital] = useState<VitalMetricId>("bp");
  const [takenMeds, setTakenMeds] = useState<Record<string, boolean>>({
    metformin: true,
    atorvastatin: false,
  });

  const currentMarker = BIOMARKERS.find((b) => b.id === selectedMarker) ?? BIOMARKERS[0];
  const currentTrend = VITAL_TRENDS[activeVital];

  const toggleMed = (id: string) => {
    setTakenMeds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative group rounded-3xl md:rounded-[2rem] p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-200/40 to-slate-200/20 dark:from-white/15 dark:via-white/5 dark:to-transparent shadow-[0_32px_80px_-20px_rgba(15,23,42,0.16)] dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.75)]">
      {/* Subtle ambient glow behind preview */}
      <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-blue-500/15 via-indigo-500/10 to-emerald-500/15 blur-3xl opacity-70 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="rounded-[calc(1.5rem-1px)] md:rounded-[calc(2rem-1px)] bg-white/95 dark:bg-[#070c18]/95 backdrop-blur-2xl overflow-hidden border border-white/60 dark:border-white/[0.06]">
        {/* Top Specular Hairline */}
        <div className="pointer-events-none h-px w-full bg-gradient-to-r from-transparent via-blue-400/50 to-transparent" />

        {/* Window Chrome */}
        <div className="flex items-center justify-between px-3.5 sm:px-5 md:px-6 py-2.5 sm:py-3.5 border-b border-slate-200/80 dark:border-white/[0.06] bg-slate-50/85 dark:bg-white/[0.02]">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ff5f56]/90 shadow-inner" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ffbd2e]/90 shadow-inner" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#27c93f]/90 shadow-inner" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400 shadow-xs">
            <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-500" />
            <span>carecompass.ai/dashboard</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Gemini AI Ready
          </div>
        </div>

        {/* Main Preview Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[430px]">
          {/* Left Sidebar (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col justify-between p-5 border-r border-slate-200/80 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.01]">
            <div className="space-y-1.5">
              <div className="px-3 pb-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                Clinical Modules
              </div>
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.05] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={active ? "text-current" : tab.accent}>{tab.icon}</span>
                      {tab.label}
                    </span>
                    {active && <ChevronRight className="w-4 h-4 opacity-75" />}
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-50/90 to-indigo-50/60 dark:from-blue-500/10 dark:to-indigo-500/5 border border-blue-200/60 dark:border-blue-400/15">
              <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Live Interactive Demo
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                Switch tabs, click biomarkers, toggle vital trends, or check off doses.
              </p>
            </div>
          </aside>

          {/* Mobile/Tablet Tab Switcher */}
          <div className="lg:hidden flex items-center gap-1.5 p-2.5 sm:p-3 border-b border-slate-200/80 dark:border-white/[0.06] overflow-x-auto bg-slate-50/50 dark:bg-white/[0.01]">
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-sm"
                      : "text-slate-600 dark:text-slate-400 bg-white/80 dark:bg-white/[0.04]"
                  }`}
                >
                  {tab.icon}
                  {tab.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Right Content Canvas */}
          <div className="lg:col-span-9 p-4 sm:p-6 md:p-8 text-left">
            {activeTab === "report" && (
              <div className="space-y-4 sm:space-y-5 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                      OCR + Gemini Synthesis
                    </span>
                    <h3 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      Comprehensive Metabolic &amp; Lipid Panel
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Decoded in 1.8s
                  </span>
                </div>

                {/* Interactive Biomarker Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {BIOMARKERS.map((m) => {
                    const isSelected = selectedMarker === m.id;
                    const barColor =
                      m.tone === "emerald"
                        ? "bg-emerald-500"
                        : m.tone === "amber"
                        ? "bg-amber-500"
                        : "bg-rose-500";
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedMarker(m.id)}
                        className={`text-left p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer ${
                          isSelected
                            ? "bg-white dark:bg-white/[0.06] border-blue-500/40 ring-2 ring-blue-500/15 shadow-md"
                            : "bg-slate-50/90 dark:bg-white/[0.025] border-slate-200/70 dark:border-white/[0.06] hover:border-slate-300 dark:hover:border-white/[0.15]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{m.name}</span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              m.tone === "emerald"
                                ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                                : m.tone === "amber"
                                ? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
                                : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight tabular-nums">
                          {m.value}
                        </div>
                        <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${barColor} transition-all duration-500`}
                            style={{ width: `${m.percent}%` }}
                          />
                        </div>
                        <div className="text-[10px] sm:text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-1.5">
                          {m.range}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Plain-Language Summary */}
                <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-r from-blue-50/95 via-indigo-50/50 to-transparent dark:from-blue-500/10 dark:via-indigo-500/5 dark:to-transparent border border-blue-200/70 dark:border-blue-400/20">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-700 dark:text-blue-300">
                      <Sparkles className="w-4 h-4" />
                      AI Summary — {currentMarker.name}
                    </div>
                    <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
                      Click any biomarker above
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    {currentMarker.note}
                  </p>
                </div>
              </div>
            )}

            {activeTab === "vitals" && (
              <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400 font-semibold">
                      Biometric Telemetry
                    </span>
                    <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      30-Day Vitals &amp; Trend Detection
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Stable Baseline
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    {
                      id: "bp" as VitalMetricId,
                      label: "Blood Pressure",
                      val: "118/76",
                      unit: "mmHg",
                      icon: <HeartPulse className="w-4 h-4 text-rose-500" />,
                      clickable: true,
                    },
                    {
                      id: "hr" as VitalMetricId,
                      label: "Resting HR",
                      val: "64",
                      unit: "bpm",
                      icon: <Activity className="w-4 h-4 text-cyan-500" />,
                      clickable: true,
                    },
                    {
                      id: "glucose" as VitalMetricId,
                      label: "Fasting Glucose",
                      val: "94",
                      unit: "mg/dL",
                      icon: <Droplets className="w-4 h-4 text-emerald-500" />,
                      clickable: true,
                    },
                    {
                      id: null,
                      label: "SpO2",
                      val: "99%",
                      unit: "oxygen",
                      icon: <CheckCircle2 className="w-4 h-4 text-blue-500" />,
                      clickable: false,
                    },
                  ].map((v) => {
                    const isSelected = v.id && activeVital === v.id;
                    return (
                      <button
                        key={v.label}
                        type="button"
                        disabled={!v.clickable}
                        onClick={() => v.id && setActiveVital(v.id)}
                        className={`text-left p-3.5 rounded-2xl border transition-all ${
                          v.clickable ? "cursor-pointer" : "cursor-default"
                        } ${
                          isSelected
                            ? "bg-white dark:bg-white/[0.06] border-blue-500/40 ring-2 ring-blue-500/15 shadow-sm"
                            : "bg-slate-50/90 dark:bg-white/[0.03] border-slate-200/70 dark:border-white/[0.06]"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {v.label}
                          </span>
                          {v.icon}
                        </div>
                        <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                          {v.val}{" "}
                          <span className="text-xs font-normal text-slate-400">{v.unit}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Interactive SVG Trend Chart */}
                <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span className="font-semibold text-slate-700 dark:text-slate-200">
                      {currentTrend.label}
                    </span>
                    <span className={`font-mono font-medium ${currentTrend.deltaTone}`}>
                      {currentTrend.delta}
                    </span>
                  </div>
                  <svg viewBox="0 0 400 90" className="w-full h-24 overflow-visible">
                    <defs>
                      <linearGradient id={currentTrend.gradId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={currentTrend.stroke} stopOpacity="0.28" />
                        <stop offset="100%" stopColor={currentTrend.stroke} stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path d={currentTrend.area} fill={`url(#${currentTrend.gradId})`} />
                    <path
                      d={currentTrend.path}
                      fill="none"
                      stroke={currentTrend.stroke}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="400" cy={currentTrend.endY} r="4.5" fill={currentTrend.stroke} />
                    <circle
                      cx="400"
                      cy={currentTrend.endY}
                      r="9"
                      fill={currentTrend.stroke}
                      opacity="0.2"
                    />
                  </svg>
                </div>
              </div>
            )}

            {activeTab === "rx" && (
              <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-violet-600 dark:text-violet-400 font-semibold">
                      Pharmacology Breakdown
                    </span>
                    <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      Simplified Prescription Schedule
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    No Severe Interactions
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      id: "metformin",
                      med: "Metformin HCl 500 mg",
                      schedule: "1 tablet twice daily with meals",
                      purpose: "Supports healthy blood glucose regulation",
                      time: "08:00 AM • 08:00 PM",
                    },
                    {
                      id: "atorvastatin",
                      med: "Atorvastatin 10 mg",
                      schedule: "1 tablet once daily at bedtime",
                      purpose: "Helps lower LDL cholesterol levels",
                      time: "10:00 PM",
                    },
                  ].map((rx) => {
                    const isTaken = Boolean(takenMeds[rx.id]);
                    return (
                      <div
                        key={rx.id}
                        className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="font-semibold text-slate-900 dark:text-white text-sm md:text-base">
                            {rx.med}
                          </div>
                          <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            {rx.schedule}
                          </div>
                          <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                            {rx.purpose}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-start sm:self-center">
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-xs font-mono text-slate-600 dark:text-slate-300">
                            <Clock className="w-3.5 h-3.5 text-violet-500" />
                            {rx.time}
                          </div>
                          <button
                            type="button"
                            onClick={() => toggleMed(rx.id)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                              isTaken
                                ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                                : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90"
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            {isTaken ? "Taken" : "Mark Taken"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeTab === "emergency" && (
              <div className="space-y-5 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-rose-600 dark:text-rose-400 font-semibold">
                      First-Responder Ready
                    </span>
                    <h3 className="text-lg md:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      Digital Emergency Medical ID
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                    <AlertCircle className="w-3.5 h-3.5" />
                    QR Shareable
                  </span>
                </div>

                <div className="relative overflow-hidden p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-rose-950/90 text-white border border-slate-700/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-xl">
                  <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-rose-500/20 blur-2xl" />
                  <div className="space-y-3.5 relative z-10">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-bold">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        Blood Group: O+
                      </span>
                      <span className="text-xs text-slate-400 font-mono">ID: CC-9482-EM</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 text-xs">
                      <div>
                        <span className="text-slate-400 block mb-0.5">Known Allergies</span>
                        <span className="font-semibold text-white">Penicillin, Sulfa Drugs</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block mb-0.5">Emergency Contact</span>
                        <span className="font-semibold text-white">Dr. A. Mehta • +91 98XXX XXXXX</span>
                      </div>
                    </div>
                  </div>
                  <div className="relative z-10 p-3 rounded-xl bg-white text-slate-900 shrink-0 self-center sm:self-auto shadow-lg ring-4 ring-white/10">
                    <QrCode className="w-16 h-16" strokeWidth={1.6} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
