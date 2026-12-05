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
} from "lucide-react";

type TabId = "report" | "vitals" | "rx" | "emergency";

interface TabItem {
  id: TabId;
  label: string;
  shortLabel: string;
  icon: React.ReactNode;
  badge?: string;
}

const TABS: TabItem[] = [
  { id: "report", label: "Report Explainer", shortLabel: "Reports", icon: <FileText className="w-4 h-4" /> },
  { id: "vitals", label: "Vitals Analytics", shortLabel: "Vitals", icon: <Activity className="w-4 h-4" /> },
  { id: "rx", label: "Rx Simplifier", shortLabel: "Rx", icon: <Pill className="w-4 h-4" /> },
  { id: "emergency", label: "Emergency ID", shortLabel: "ID Card", icon: <Shield className="w-4 h-4" /> },
];

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState<TabId>("report");

  return (
    <div className="relative group rounded-3xl md:rounded-[2rem] p-[1px] bg-gradient-to-b from-slate-200/90 via-slate-200/40 to-slate-200/20 dark:from-white/15 dark:via-white/5 dark:to-transparent shadow-[0_32px_80px_-20px_rgba(15,23,42,0.18)] dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.75)]">
      {/* Subtle ambient glow behind preview */}
      <div className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-blue-500/15 via-indigo-500/10 to-emerald-500/15 blur-2xl opacity-70 group-hover:opacity-100 transition-opacity duration-700" />

      <div className="rounded-[calc(1.5rem-1px)] md:rounded-[calc(2rem-1px)] bg-white/95 dark:bg-[#080d1a]/95 backdrop-blur-2xl overflow-hidden border border-white/60 dark:border-white/[0.06]">
        {/* Window Chrome */}
        <div className="flex items-center justify-between px-3 sm:px-4 md:px-6 py-2.5 sm:py-3.5 border-b border-slate-200/80 dark:border-white/[0.06] bg-slate-50/80 dark:bg-white/[0.02]">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ff5f56]/90" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#ffbd2e]/90" />
            <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-[#27c93f]/90" />
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-white dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-[10px] sm:text-[11px] font-mono text-slate-500 dark:text-slate-400">
            <Lock className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-emerald-500" />
            <span>carecompass.ai/dashboard</span>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Gemini AI Ready
          </div>
        </div>

        {/* Main Preview Body */}
        <div className="grid grid-cols-1 lg:grid-cols-12 lg:min-h-[420px]">
          {/* Left Sidebar (Desktop) */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col justify-between p-5 border-r border-slate-200/80 dark:border-white/[0.06] bg-slate-50/50 dark:bg-white/[0.01]">
            <div className="space-y-1.5">
              <div className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                Clinical Modules
              </div>
              {TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                        : "text-slate-600 dark:text-slate-400 hover:bg-slate-200/60 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {tab.icon}
                      {tab.label}
                    </span>
                    {active && <ChevronRight className="w-4 h-4 opacity-80" />}
                  </button>
                );
              })}
            </div>

            <div className="p-3.5 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-50/60 dark:from-blue-500/10 dark:to-indigo-500/5 border border-blue-200/60 dark:border-blue-400/15">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Interactive Preview
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                Click any module above to inspect sample clinical outputs.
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
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-lg sm:rounded-xl text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-600 dark:text-slate-400 bg-white/70 dark:bg-white/[0.04]"
                  }`}
                >
                  {tab.icon}
                  {tab.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Right Content Canvas */}
          <div className="lg:col-span-9 p-3.5 sm:p-5 md:p-8 text-left">
            {activeTab === "report" && (
              <div className="space-y-3.5 sm:space-y-5 animate-[fadeIn_0.3s_ease-out]">
                <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3">
                  <div>
                    <span className="text-[10px] sm:text-[11px] font-mono uppercase tracking-wider text-blue-600 dark:text-blue-400 font-semibold">
                      OCR + Gemini Synthesis
                    </span>
                    <h3 className="text-base sm:text-lg md:text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                      Comprehensive Metabolic &amp; Lipid Panel
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[11px] sm:text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                    Decoded in 1.8s
                  </span>
                </div>

                {/* Biomarker Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3.5">
                  {[
                    { name: "HbA1c", value: "5.4%", range: "Ref: 4.0–5.6%", status: "Optimal", tone: "emerald" },
                    { name: "LDL Cholesterol", value: "118 mg/dL", range: "Ref: <100 mg/dL", status: "Borderline", tone: "amber" },
                    { name: "Vitamin D (25-OH)", value: "24 ng/mL", range: "Ref: 30–100 ng/mL", status: "Low", tone: "rose" },
                  ].map((m) => (
                    <div
                      key={m.name}
                      className="p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]"
                    >
                      <div className="flex items-center justify-between mb-1 sm:mb-2">
                        <span className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">{m.name}</span>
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
                      <div className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight">{m.value}</div>
                      <div className="text-[10px] sm:text-[11px] font-mono text-slate-400 dark:text-slate-500 mt-0.5 sm:mt-1">{m.range}</div>
                    </div>
                  ))}
                </div>

                {/* Plain-Language Summary */}
                <div className="p-3 sm:p-4 md:p-5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-transparent dark:from-blue-500/10 dark:via-indigo-500/5 dark:to-transparent border border-blue-200/70 dark:border-blue-400/20">
                  <div className="flex items-center gap-2 text-[11px] sm:text-xs font-semibold text-blue-700 dark:text-blue-300 mb-1 sm:mb-2">
                    <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    Plain-Language AI Summary
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                    Your blood sugar control (<strong>HbA1c 5.4%</strong>) is well within the healthy range.{" "}
                    <strong>LDL cholesterol</strong> is mildly elevated, and <strong>Vitamin D</strong> is slightly below
                    optimal—consider discussing dietary fiber adjustments and Vitamin D3 supplementation with your
                    physician.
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20">
                    <TrendingUp className="w-3.5 h-3.5" />
                    Stable Baseline
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: "Blood Pressure", val: "118/76", unit: "mmHg", icon: <HeartPulse className="w-4 h-4 text-rose-500" /> },
                    { label: "Resting HR", val: "64", unit: "bpm", icon: <Activity className="w-4 h-4 text-blue-500" /> },
                    { label: "Fasting Glucose", val: "94", unit: "mg/dL", icon: <Droplets className="w-4 h-4 text-emerald-500" /> },
                    { label: "SpO2", val: "99%", unit: "oxygen", icon: <CheckCircle2 className="w-4 h-4 text-cyan-500" /> },
                  ].map((v) => (
                    <div
                      key={v.label}
                      className="p-3.5 rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{v.label}</span>
                        {v.icon}
                      </div>
                      <div className="text-lg md:text-xl font-bold text-slate-900 dark:text-white">
                        {v.val} <span className="text-xs font-normal text-slate-400">{v.unit}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Clean SVG Trend Chart */}
                <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-3">
                    <span className="font-medium">Systolic BP Trend (Last 14 Days)</span>
                    <span className="font-mono text-emerald-600 dark:text-emerald-400">-4% vs prior period</span>
                  </div>
                  <svg viewBox="0 0 400 90" className="w-full h-24 overflow-visible">
                    <defs>
                      <linearGradient id="vitalsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M0 55 C40 48, 70 62, 110 46 C150 30, 185 44, 225 38 C265 32, 310 26, 355 30 L400 24 L400 90 L0 90 Z"
                      fill="url(#vitalsGrad)"
                    />
                    <path
                      d="M0 55 C40 48, 70 62, 110 46 C150 30, 185 44, 225 38 C265 32, 310 26, 355 30 L400 24"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <circle cx="400" cy="24" r="4" fill="#3b82f6" />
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    No Severe Interactions
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    {
                      med: "Metformin HCl 500 mg",
                      schedule: "1 tablet twice daily with meals",
                      purpose: "Supports healthy blood glucose regulation",
                      time: "08:00 AM • 08:00 PM",
                    },
                    {
                      med: "Atorvastatin 10 mg",
                      schedule: "1 tablet once daily at bedtime",
                      purpose: "Helps lower LDL cholesterol levels",
                      time: "10:00 PM",
                    },
                  ].map((rx) => (
                    <div
                      key={rx.med}
                      className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="font-semibold text-slate-900 dark:text-white text-sm md:text-base">
                          {rx.med}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{rx.schedule}</div>
                        <div className="text-xs text-blue-600 dark:text-blue-400 mt-1">{rx.purpose}</div>
                      </div>
                      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-xs font-mono text-slate-600 dark:text-slate-300 self-start sm:self-center">
                        <Clock className="w-3.5 h-3.5 text-violet-500" />
                        {rx.time}
                      </div>
                    </div>
                  ))}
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
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/20">
                    <AlertCircle className="w-3.5 h-3.5" />
                    QR Shareable
                  </span>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-white/[0.06] dark:to-white/[0.02] text-white border border-slate-700/50 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-bold">
                        Blood Group: O+
                      </span>
                      <span className="text-xs text-slate-300 font-mono">ID: CC-9482-EM</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
                      <div>
                        <span className="text-slate-400 block">Known Allergies</span>
                        <span className="font-semibold text-white">Penicillin, Sulfa Drugs</span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Emergency Contact</span>
                        <span className="font-semibold text-white">Dr. A. Mehta • +91 98XXX XXXXX</span>
                      </div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-white text-slate-900 shrink-0 self-center sm:self-auto shadow-lg">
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
