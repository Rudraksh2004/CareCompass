"use client";

import { useEffect, useState, useMemo, useRef, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/authFetch";
import { addHealthLog, getHealthLogs, deleteHealthLog } from "@/services/healthService";
import { getUserProfile } from "@/services/userService";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import AIReportCard from "@/components/AIReportCard";
import * as htmlToImage from "html-to-image";
import { exportMedicalPDF } from "@/utils/pdfExporter";
import {
  Activity,
  TrendingUp,
  TrendingDown,
  Minus,
  BrainCircuit,
  Download,
  Plus,
  Heart,
  Droplet,
  Scale,
  Sparkles,
  ShieldCheck,
  BarChart3,
  Info,
  History,
  Trash2,
  CheckCircle2,
  ArrowUpRight,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";

type MetricTheme = {
  stroke: string;
  gradientId: string;
  pillActive: string;
  iconBg: string;
  iconText: string;
  badge: string;
  ring: string;
  button: string;
};

const METRIC_THEMES: Record<string, MetricTheme> = {
  indigo: {
    stroke: "#4f46e5",
    gradientId: "gradIndigo",
    pillActive:
      "bg-gradient-to-br from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-500/25 border-transparent",
    iconBg: "bg-indigo-500/10 dark:bg-indigo-500/15",
    iconText: "text-indigo-600 dark:text-indigo-400",
    badge: "bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    ring: "focus:ring-indigo-500/20 focus:border-indigo-500/50",
    button:
      "bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 shadow-indigo-500/25",
  },
  amber: {
    stroke: "#f59e0b",
    gradientId: "gradAmber",
    pillActive:
      "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg shadow-amber-500/25 border-transparent",
    iconBg: "bg-amber-500/10 dark:bg-amber-500/15",
    iconText: "text-amber-600 dark:text-amber-400",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    ring: "focus:ring-amber-500/20 focus:border-amber-500/50",
    button:
      "bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 shadow-amber-500/25",
  },
  emerald: {
    stroke: "#10b981",
    gradientId: "gradEmerald",
    pillActive:
      "bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-500/25 border-transparent",
    iconBg: "bg-emerald-500/10 dark:bg-emerald-500/15",
    iconText: "text-emerald-600 dark:text-emerald-400",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    ring: "focus:ring-emerald-500/20 focus:border-emerald-500/50",
    button:
      "bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 shadow-emerald-500/25",
  },
  rose: {
    stroke: "#f43f5e",
    gradientId: "gradRose",
    pillActive:
      "bg-gradient-to-br from-rose-500 to-pink-600 text-white shadow-lg shadow-rose-500/25 border-transparent",
    iconBg: "bg-rose-500/10 dark:bg-rose-500/15",
    iconText: "text-rose-600 dark:text-rose-400",
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    ring: "focus:ring-rose-500/20 focus:border-rose-500/50",
    button:
      "bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 shadow-rose-500/25",
  },
  violet: {
    stroke: "#8b5cf6",
    gradientId: "gradViolet",
    pillActive:
      "bg-gradient-to-br from-violet-600 to-purple-600 text-white shadow-lg shadow-violet-500/25 border-transparent",
    iconBg: "bg-violet-500/10 dark:bg-violet-500/15",
    iconText: "text-violet-600 dark:text-violet-400",
    badge: "bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20",
    ring: "focus:ring-violet-500/20 focus:border-violet-500/50",
    button:
      "bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 shadow-violet-500/25",
  },
};

const METRIC_OPTIONS = [
  { value: "weight", label: "Weight", unit: "kg", icon: Scale, theme: "indigo", placeholder: "e.g., 72.5" },
  { value: "blood_sugar", label: "Blood Sugar", unit: "mg/dL", icon: Droplet, theme: "amber", placeholder: "e.g., 98" },
  { value: "blood_pressure", label: "Blood Pressure", unit: "mmHg", icon: Activity, theme: "emerald", placeholder: "e.g., 120" },
  { value: "heart_rate", label: "Heart Rate", unit: "BPM", icon: Heart, theme: "rose", placeholder: "e.g., 72" },
  { value: "custom", label: "Custom Metric", unit: "units", icon: SlidersHorizontal, theme: "violet", placeholder: "e.g., 98.6" },
];

type RangeFilter = "7" | "14" | "30" | "all";

export default function HealthPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Syncing Biometric Workspace...
          </p>
        </div>
      }
    >
      <HealthContent />
    </Suspense>
  );
}

function HealthContent() {
  const { user } = useAuth();

  const [type, setType] = useState("weight");
  const [customMetric, setCustomMetric] = useState("");
  const [value, setValue] = useState("");
  const [rawLogs, setRawLogs] = useState<any[]>([]);
  const [profile, setProfile] = useState<any>(null);
  const [rangeFilter, setRangeFilter] = useState<RangeFilter>("all");

  const [savingLog, setSavingLog] = useState(false);
  const [justSaved, setJustSaved] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const [insight, setInsight] = useState("");
  const [trendAnalysis, setTrendAnalysis] = useState("");
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [loadingTrend, setLoadingTrend] = useState(false);
  const [exportingPDF, setExportingPDF] = useState(false);

  const chartRef = useRef<HTMLDivElement>(null);

  const effectiveType = type === "custom" ? customMetric.trim() : type;
  const currentMetric = METRIC_OPTIONS.find((m) => m.value === type) || METRIC_OPTIONS[4];
  const theme = METRIC_THEMES[currentMetric.theme];
  const MetricIcon = currentMetric.icon;

  const loadLogs = async () => {
    if (!user || !effectiveType) {
      setRawLogs([]);
      return;
    }
    setLoadingLogs(true);
    try {
      const data = await getHealthLogs(user.uid, effectiveType);
      setRawLogs(data);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    setInsight("");
    setTrendAnalysis("");
    if (user && effectiveType) {
      loadLogs();
      getUserProfile(user.uid).then(setProfile);
    } else {
      setRawLogs([]);
    }
  }, [user, effectiveType]);

  const handleAdd = async () => {
    if (!user || !value || !effectiveType || savingLog) return;
    setSavingLog(true);
    try {
      await addHealthLog(user.uid, effectiveType, value);
      setValue("");
      setJustSaved(true);
      setTimeout(() => setJustSaved(false), 2200);
      await loadLogs();
    } finally {
      setSavingLog(false);
    }
  };

  const handleDelete = async (logId: string) => {
    if (!user || !logId || deletingId) return;
    setDeletingId(logId);
    try {
      await deleteHealthLog(user.uid, logId);
      await loadLogs();
    } finally {
      setDeletingId(null);
    }
  };

  const generateInsight = async () => {
    if (rawLogs.length === 0) return;
    setLoadingInsight(true);
    setInsight("");
    try {
      const res = await authFetch("/api/ai/health-insight", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logs: rawLogs, type: effectiveType }),
      });
      const data = await res.json();
      setInsight(data.insight || "No insight generated.");
    } catch {
      setInsight("Failed to generate insight.");
    }
    setLoadingInsight(false);
  };

  const detectTrend = async () => {
    if (rawLogs.length < 2) return;
    setLoadingTrend(true);
    setTrendAnalysis("");
    try {
      const res = await authFetch("/api/ai/trend-detection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logs: rawLogs, type: effectiveType, profile }),
      });
      const data = await res.json();
      setTrendAnalysis(data.analysis || "No trend analysis generated.");
    } catch {
      setTrendAnalysis("Trend detection failed.");
    }
    setLoadingTrend(false);
  };

  const downloadFullAIReport = async () => {
    if (!chartRef.current || rawLogs.length === 0) return;
    setExportingPDF(true);
    try {
      const isDark = document.documentElement.classList.contains("dark");
      const chartImage = await htmlToImage.toPng(chartRef.current, {
        cacheBust: true,
        backgroundColor: isDark ? "#030712" : "#ffffff",
        style: { borderRadius: "0px" },
      });
      const formattedLogs = rawLogs
        .map((log: any, index: number) => {
          const date = log.createdAt?.seconds
            ? new Date(log.createdAt.seconds * 1000).toLocaleDateString()
            : `Entry ${index + 1}`;
          return `Entry ${index + 1} (${date}): ${log.value}`;
        })
        .join("\n");
      const combinedAIReport = `AI Health Insight:\n${insight || "No insight generated."}\n\nAI Trend Detection:\n${trendAnalysis || "No trend analysis generated."}`;
      await exportMedicalPDF(
        `AI Health Trend Report (${effectiveType.toUpperCase()})`,
        formattedLogs,
        combinedAIReport,
        chartImage
      );
    } catch {
      alert("Failed to export PDF.");
    }
    setExportingPDF(false);
  };

  const processedChartData = useMemo(() => {
    if (!rawLogs || rawLogs.length === 0) return [];
    const mapped = rawLogs.map((log: any, index: number) => {
      const numericVal = Number(log.value);
      const dateObj = log.createdAt?.seconds ? new Date(log.createdAt.seconds * 1000) : null;
      return {
        id: log.id || `log-${index}`,
        name: `Entry ${index + 1}`,
        value: numericVal,
        date: dateObj
          ? dateObj.toLocaleDateString(undefined, { month: "short", day: "numeric" })
          : `#${index + 1}`,
        fullDate: dateObj
          ? dateObj.toLocaleString(undefined, {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })
          : `Entry ${index + 1}`,
      };
    });

    const withStatus = mapped.map((point, index) => {
      if (index === 0) return { ...point, status: "normal", delta: 0, percentChange: 0 };
      const prev = mapped[index - 1].value;
      const current = point.value;
      const delta = current - prev;
      const percentChange = prev !== 0 ? (Math.abs(delta) / Math.abs(prev)) * 100 : 0;
      let status: "normal" | "warning" | "abnormal" = "normal";
      if (percentChange >= 8) status = "abnormal";
      else if (percentChange >= 4) status = "warning";
      return { ...point, status, delta, percentChange };
    });

    if (rangeFilter === "all") return withStatus;
    const limit = Number(rangeFilter);
    return withStatus.slice(-limit);
  }, [rawLogs, rangeFilter]);

  const stats = useMemo(() => {
    if (processedChartData.length === 0) {
      return {
        latest: null as number | null,
        latestDate: "",
        avg: null as number | null,
        min: null as number | null,
        max: null as number | null,
        delta: null as number | null,
        deltaPercent: null as number | null,
      };
    }
    const values = processedChartData.map((d) => d.value).filter((v) => !Number.isNaN(v));
    if (values.length === 0) {
      return { latest: null, latestDate: "", avg: null, min: null, max: null, delta: null, deltaPercent: null };
    }
    const latestPoint = processedChartData[processedChartData.length - 1];
    const prevPoint = processedChartData.length > 1 ? processedChartData[processedChartData.length - 2] : null;
    const sum = values.reduce((acc, v) => acc + v, 0);
    const avg = sum / values.length;
    const min = Math.min(...values);
    const max = Math.max(...values);
    const delta = prevPoint ? latestPoint.value - prevPoint.value : null;
    const deltaPercent =
      prevPoint && prevPoint.value !== 0 ? ((latestPoint.value - prevPoint.value) / Math.abs(prevPoint.value)) * 100 : null;

    return {
      latest: latestPoint.value,
      latestDate: latestPoint.fullDate,
      avg,
      min,
      max,
      delta,
      deltaPercent,
    };
  }, [processedChartData]);

  const recentLogs = useMemo(() => {
    return [...processedChartData].reverse().slice(0, 8);
  }, [processedChartData]);

  const formatNum = (n: number | null) => {
    if (n === null || Number.isNaN(n)) return "—";
    return Number.isInteger(n) ? n.toString() : n.toFixed(1);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-12 sm:pb-20">
      {/* ─── Hero Header ─── */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-4 sm:p-6 md:p-9 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-500/15 via-blue-500/10 to-emerald-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Biometric Telemetry &amp; AI Analytics
            </div>

            <div className="flex items-center gap-3 sm:gap-3.5">
              <div className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl ${theme.iconBg} ${theme.iconText} ring-1 ring-inset ring-black/5 dark:ring-white/10 shrink-0`}>
                <MetricIcon className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={2.2} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                  Health Tracking
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                  Monitor vital trends, detect anomalies early, and generate clinical AI summaries.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] flex items-center gap-2.5 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                <Activity className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div>
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total Readings
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {rawLogs.length} {rawLogs.length === 1 ? "Entry" : "Entries"}
                </div>
              </div>
            </div>

            <button
              onClick={downloadFullAIReport}
              disabled={exportingPDF || rawLogs.length === 0}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {exportingPDF ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />}
              Export PDF
            </button>
          </div>
        </div>

        {/* ─── Metric Selector Bar ─── */}
        <div className="relative z-10 mt-7 pt-6 border-t border-slate-200/70 dark:border-white/[0.06]">
          <div className="flex flex-wrap items-center gap-2.5">
            {METRIC_OPTIONS.map((m) => {
              const Icon = m.icon;
              const isSelected = type === m.value;
              const mTheme = METRIC_THEMES[m.theme];

              return (
                <button
                  key={m.value}
                  onClick={() => setType(m.value)}
                  className={`group flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 border cursor-pointer ${
                    isSelected
                      ? mTheme.pillActive
                      : "bg-white/70 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:bg-white dark:hover:bg-white/[0.07] hover:border-slate-300 dark:hover:border-white/20"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                      isSelected ? "text-white" : mTheme.iconText
                    }`}
                  />
                  <span>{m.label}</span>
                  {m.unit && m.value !== "custom" && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-semibold ${
                        isSelected
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {m.unit}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─── KPI Summary Strip ─── */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#0b1120]/70 backdrop-blur-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Latest Reading
            </span>
            <span className={`p-1.5 rounded-lg ${theme.iconBg} ${theme.iconText}`}>
              <MetricIcon className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {formatNum(stats.latest)}
            </span>
            {stats.latest !== null && currentMetric.value !== "custom" && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {currentMetric.unit}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5 truncate">
            {stats.latestDate ? `Recorded ${stats.latestDate}` : "No readings yet"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#0b1120]/70 backdrop-blur-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Period Average
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
              <BarChart3 className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {formatNum(stats.avg)}
            </span>
            {stats.avg !== null && currentMetric.value !== "custom" && (
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {currentMetric.unit}
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            Across {processedChartData.length} {processedChartData.length === 1 ? "entry" : "entries"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#0b1120]/70 backdrop-blur-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Min / Max Range
            </span>
            <span className="p-1.5 rounded-lg bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
              <ArrowUpRight className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {stats.min !== null ? `${formatNum(stats.min)} – ${formatNum(stats.max)}` : "—"}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {stats.min !== null ? `Spread: ${formatNum((stats.max ?? 0) - (stats.min ?? 0))} ${currentMetric.value !== "custom" ? currentMetric.unit : ""}` : "Awaiting data"}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#0b1120]/70 backdrop-blur-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Recent Shift
            </span>
            <span
              className={`p-1.5 rounded-lg ${
                stats.delta === null || stats.delta === 0
                  ? "bg-slate-100 dark:bg-white/[0.06] text-slate-500"
                  : stats.delta > 0
                  ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                  : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              }`}
            >
              {stats.delta === null || stats.delta === 0 ? (
                <Minus className="w-3.5 h-3.5" />
              ) : stats.delta > 0 ? (
                <TrendingUp className="w-3.5 h-3.5" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" />
              )}
            </span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {stats.delta !== null ? `${stats.delta > 0 ? "+" : ""}${formatNum(stats.delta)}` : "—"}
            </span>
            {stats.deltaPercent !== null && (
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  Math.abs(stats.deltaPercent) >= 8
                    ? "bg-rose-500/10 text-rose-600 dark:text-rose-400"
                    : Math.abs(stats.deltaPercent) >= 4
                    ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                    : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                }`}
              >
                {stats.deltaPercent > 0 ? "+" : ""}
                {stats.deltaPercent.toFixed(1)}%
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            Compared to previous entry
          </p>
        </div>
      </section>

      {/* ─── Main Bento Workspace ─── */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Chart + AI Actions */}
        <div className="lg:col-span-8 space-y-6">
          {/* Chart Card */}
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-6 md:p-7 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.05)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {type === "custom" ? customMetric || "Custom Metric" : currentMetric.label} Trend
                  </h2>
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${theme.badge}`}>
                    {currentMetric.value !== "custom" ? currentMetric.unit : "Custom"}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Automated variance highlighting flags shifts ≥4% (moderate) and ≥8% (high).
                </p>
              </div>

              {/* Range Filter Pills */}
              <div className="inline-flex items-center p-1 rounded-xl bg-slate-100/90 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/[0.06] self-start">
                {(
                  [
                    { key: "7", label: "Last 7" },
                    { key: "14", label: "Last 14" },
                    { key: "30", label: "Last 30" },
                    { key: "all", label: "All" },
                  ] as { key: RangeFilter; label: string }[]
                ).map((item) => (
                  <button
                    key={item.key}
                    onClick={() => setRangeFilter(item.key)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      rangeFilter === item.key
                        ? "bg-white dark:bg-white/10 text-slate-900 dark:text-white shadow-sm"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {loadingLogs ? (
              <div className="h-[340px] flex flex-col items-center justify-center gap-3 text-slate-400">
                <Loader2 className="w-7 h-7 animate-spin text-indigo-500" />
                <span className="text-xs font-semibold">Loading readings...</span>
              </div>
            ) : processedChartData.length === 0 ? (
              <div className="h-[340px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.01] flex flex-col items-center justify-center p-8 text-center">
                <div className={`w-14 h-14 rounded-2xl ${theme.iconBg} ${theme.iconText} flex items-center justify-center mb-4`}>
                  <TrendingUp className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {type === "custom" && !customMetric.trim()
                    ? "Enter a custom metric name"
                    : `No ${type === "custom" ? customMetric : currentMetric.label.toLowerCase()} readings yet`}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1.5 leading-relaxed">
                  {type === "custom" && !customMetric.trim()
                    ? "Define a custom metric label in the Log Reading panel to start tracking."
                    : "Use the Log Reading panel on the right to record your first measurement and visualize your trend."}
                </p>
              </div>
            ) : (
              <div ref={chartRef} className="w-full h-[340px] md:h-[380px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={processedChartData} margin={{ top: 16, right: 16, left: -12, bottom: 4 }}>
                    <defs>
                      <linearGradient id={theme.gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={theme.stroke} stopOpacity={0.28} />
                        <stop offset="95%" stopColor={theme.stroke} stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="4 4" stroke="currentColor" className="text-slate-200 dark:text-white/[0.06]" vertical={false} />
                    <XAxis
                      dataKey="date"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontWeight: 600, fontSize: 11 }}
                      dy={10}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "#64748b", fontWeight: 600, fontSize: 11 }}
                      domain={["auto", "auto"]}
                    />
                    {stats.avg !== null && (
                      <ReferenceLine
                        y={stats.avg}
                        stroke={theme.stroke}
                        strokeDasharray="5 5"
                        strokeOpacity={0.45}
                      />
                    )}
                    <Tooltip
                      content={({ active, payload }: any) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const statusColor =
                            data.status === "abnormal"
                              ? "text-rose-500"
                              : data.status === "warning"
                              ? "text-amber-500"
                              : "text-emerald-500";
                          const dotColor =
                            data.status === "abnormal"
                              ? "bg-rose-500"
                              : data.status === "warning"
                              ? "bg-amber-500"
                              : "bg-emerald-500";
                          const statusLabel =
                            data.status === "abnormal"
                              ? "High Deviation"
                              : data.status === "warning"
                              ? "Moderate Shift"
                              : "Within Baseline";

                          return (
                            <div className="px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-xl border border-slate-200/80 dark:border-white/10 shadow-xl">
                              <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                {data.fullDate}
                              </p>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-extrabold text-slate-900 dark:text-white">
                                  {data.value}
                                </span>
                                {currentMetric.value !== "custom" && (
                                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                    {currentMetric.unit}
                                  </span>
                                )}
                              </div>
                              <div className={`mt-1.5 text-[11px] font-bold flex items-center gap-1.5 ${statusColor}`}>
                                <span className={`w-2 h-2 rounded-full ${dotColor}`} />
                                {statusLabel}
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke={theme.stroke}
                      strokeWidth={3.5}
                      fillOpacity={1}
                      fill={`url(#${theme.gradientId})`}
                      animationDuration={900}
                      dot={({ cx, cy, payload }: any) => {
                        if (cx === undefined || cy === undefined) return <g key={payload.id} />;
                        const color =
                          payload.status === "abnormal"
                            ? "#f43f5e"
                            : payload.status === "warning"
                            ? "#f59e0b"
                            : theme.stroke;
                        return (
                          <g key={payload.id}>
                            {payload.status === "abnormal" && (
                              <circle
                                cx={cx}
                                cy={cy}
                                r={10}
                                fill="transparent"
                                stroke={color}
                                strokeWidth={2}
                                className="animate-ping opacity-75"
                              />
                            )}
                            <circle
                              cx={cx}
                              cy={cy}
                              r={5}
                              fill={color}
                              stroke="#ffffff"
                              strokeWidth={2.5}
                            />
                          </g>
                        );
                      }}
                      activeDot={{ r: 7, stroke: "#ffffff", strokeWidth: 3, fill: theme.stroke }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Chart Footer Legend */}
            {processedChartData.length > 0 && (
              <div className="mt-5 pt-4 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <div className="flex flex-wrap items-center gap-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: theme.stroke }} />
                    Normal (&lt;4% shift)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                    Moderate (4–8% shift)
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    High Deviation (≥8%)
                  </span>
                </div>
                {stats.avg !== null && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-4 border-t-2 border-dashed" style={{ borderColor: theme.stroke }} />
                    Mean: {formatNum(stats.avg)} {currentMetric.value !== "custom" ? currentMetric.unit : ""}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* AI Action Bar */}
          <div className="grid sm:grid-cols-2 gap-4">
            <button
              onClick={generateInsight}
              disabled={loadingInsight || rawLogs.length === 0}
              className="group relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/10 via-teal-500/5 to-white/60 dark:to-[#0b1120]/60 p-5 text-left transition-all hover:border-emerald-500/50 hover:shadow-lg hover:shadow-emerald-500/10 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {loadingInsight ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {loadingInsight ? "Analyzing Readings..." : "Generate AI Insight"}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Stability &amp; clinical context summary
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-emerald-600 dark:text-emerald-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </button>

            <button
              onClick={detectTrend}
              disabled={loadingTrend || rawLogs.length < 2}
              className="group relative overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-indigo-500/10 via-violet-500/5 to-white/60 dark:to-[#0b1120]/60 p-5 text-left transition-all hover:border-indigo-500/50 hover:shadow-lg hover:shadow-indigo-500/10 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    {loadingTrend ? <Loader2 className="w-5 h-5 animate-spin" /> : <BrainCircuit className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {loadingTrend ? "Modeling Trends..." : "Detect Predictive Trends"}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {rawLogs.length < 2 ? "Requires at least 2 readings" : "Pattern & trajectory detection"}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-indigo-600 dark:text-indigo-400 opacity-60 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>
            </button>
          </div>
        </div>

        {/* Right Column: Log Entry + Recent History */}
        <div className="lg:col-span-4 space-y-6">
          {/* Quick Log Card */}
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-6 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.05)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)] space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className={`p-2 rounded-xl ${theme.iconBg} ${theme.iconText}`}>
                  <Plus className="w-4 h-4" strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Log Reading</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Add a new {currentMetric.label.toLowerCase()} entry
                  </p>
                </div>
              </div>
              {justSaved && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full animate-in fade-in">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Saved
                </span>
              )}
            </div>

            {type === "custom" && (
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Metric Name
                </label>
                <input
                  className={`w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 px-4 py-3 rounded-xl font-semibold text-sm text-slate-900 dark:text-white outline-none focus:ring-4 transition-all ${theme.ring}`}
                  placeholder="e.g., Blood Oxygen, Temperature"
                  value={customMetric}
                  onChange={(e) => setCustomMetric(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Measurement Value
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="any"
                  className={`w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 pl-4 pr-16 py-3.5 rounded-xl font-bold text-base text-slate-900 dark:text-white outline-none focus:ring-4 transition-all ${theme.ring}`}
                  placeholder={currentMetric.placeholder}
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAdd()}
                />
                {currentMetric.value !== "custom" && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 dark:text-slate-500 pointer-events-none">
                    {currentMetric.unit}
                  </span>
                )}
              </div>
            </div>

            <button
              onClick={handleAdd}
              disabled={savingLog || !value || !effectiveType}
              className={`w-full text-white py-3.5 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${theme.button}`}
            >
              {savingLog ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving Entry...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  Save Reading
                </>
              )}
            </button>

            <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Logging at consistent times each day improves baseline accuracy and AI trend detection.
              </p>
            </div>
          </div>

          {/* Recent Readings History */}
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-6 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.05)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Recent Readings</h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                {recentLogs.length} shown
              </span>
            </div>

            {recentLogs.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 py-6 text-center">
                No entries recorded for this metric yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                {recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="group flex items-center justify-between p-3 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.05] hover:border-slate-300 dark:hover:border-white/15 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          log.status === "abnormal"
                            ? "bg-rose-500"
                            : log.status === "warning"
                            ? "bg-amber-500"
                            : "bg-emerald-500"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-baseline gap-1">
                          <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {log.value}
                          </span>
                          {currentMetric.value !== "custom" && (
                            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                              {currentMetric.unit}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {log.fullDate}
                        </div>
                      </div>
                    </div>

                    {log.id && !String(log.id).startsWith("log-") && (
                      <button
                        onClick={() => handleDelete(log.id)}
                        disabled={deletingId === log.id}
                        title="Delete entry"
                        aria-label="Delete entry"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 opacity-70 group-hover:opacity-100 transition-all cursor-pointer disabled:opacity-40"
                      >
                        {deletingId === log.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── AI Clinical Reports Section ─── */}
      <section className="pt-6 border-t border-slate-200/70 dark:border-white/[0.06] space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Clinical AI Intelligence
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              AI-generated stability evaluations and longitudinal trend modeling based on your logged telemetry.
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Insight Column */}
          <div>
            <div className="flex items-center gap-2 mb-1 px-1">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Stability Analysis
              </h3>
            </div>
            {loadingInsight ? (
              <div className="mt-4 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#0b1120]/60 p-8 flex flex-col items-center justify-center gap-3 min-h-[200px]">
                <Loader2 className="w-6 h-6 text-emerald-500 animate-spin" />
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Synthesizing laboratory insight...
                </p>
              </div>
            ) : insight ? (
              <AIReportCard title="Laboratory Insight" content={insight} />
            ) : (
              <div className="mt-4 rounded-3xl border border-dashed border-slate-200 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] p-8 flex flex-col items-center justify-center text-center min-h-[200px]">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-3">
                  <Sparkles className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No Stability Insight Yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
                  Click &ldquo;Generate AI Insight&rdquo; above to evaluate your current readings.
                </p>
              </div>
            )}
          </div>

          {/* Trend Column */}
          <div>
            <div className="flex items-center gap-2 mb-1 px-1">
              <History className="w-4 h-4 text-indigo-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                Predictive Modeling
              </h3>
            </div>
            {loadingTrend ? (
              <div className="mt-4 rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/60 dark:bg-[#0b1120]/60 p-8 flex flex-col items-center justify-center gap-3 min-h-[200px]">
                <Loader2 className="w-6 h-6 text-indigo-500 animate-spin" />
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Computing trend trajectory...
                </p>
              </div>
            ) : trendAnalysis ? (
              <AIReportCard title="Trend Detection Matrix" content={trendAnalysis} variant="trend" />
            ) : (
              <div className="mt-4 rounded-3xl border border-dashed border-slate-200 dark:border-white/10 bg-white/40 dark:bg-white/[0.02] p-8 flex flex-col items-center justify-center text-center min-h-[200px]">
                <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-3">
                  <BrainCircuit className="w-5 h-5" />
                </div>
                <p className="text-sm font-bold text-slate-800 dark:text-slate-200">No Trend Analysis Yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mt-1">
                  Log at least 2 readings and click &ldquo;Detect Predictive Trends&rdquo; to model patterns.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
