"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  addReminder,
  getUserReminders,
  deleteReminder,
  markDoseTaken,
  updateReminder,
} from "@/services/reminderService";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Bell,
  Plus,
  Search,
  Trash2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Activity,
  Pill,
  ChevronRight,
  ShieldCheck,
  Stethoscope,
  X,
  Edit3,
  Check,
  Sparkles,
} from "lucide-react";

interface Reminder {
  id: string;
  medicineName: string;
  dosage?: string;
  times: string[];
  takenTimes?: string[];
}

const TIME_PRESETS = [
  { label: "Morning", time: "08:00" },
  { label: "Afternoon", time: "13:00" },
  { label: "Evening", time: "18:00" },
  { label: "Night", time: "21:00" },
];

function getLocalTodayKey(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayTime(time24: string): string {
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${String(h12).padStart(2, "0")}:${String(m).padStart(2, "0")} ${period}`;
}

export default function ReminderPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-20 text-sm font-semibold text-slate-500 animate-pulse">
          Loading Medicine Reminders...
        </div>
      }
    >
      <ReminderContent />
    </Suspense>
  );
}

function ReminderContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [medicineName, setMedicineName] = useState(
    () => searchParams.get("medicine") || ""
  );
  const [dosage, setDosage] = useState("");
  const [time, setTime] = useState("");
  const [doseTimes, setDoseTimes] = useState<string[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editMedicine, setEditMedicine] = useState("");
  const [editDosage, setEditDosage] = useState("");
  const [editingTimeKey, setEditingTimeKey] = useState<string | null>(null);
  const [editTimeValue, setEditTimeValue] = useState("");

  const today = getLocalTodayKey();

  const fetchReminders = useCallback(async () => {
    if (!user) return;
    const data = await getUserReminders(user.uid);
    setReminders(data as Reminder[]);
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      if (!user) return;
      const data = await getUserReminders(user.uid);
      if (!cancelled) {
        setReminders(data as Reminder[]);
      }
    };
    void init();
    return () => {
      cancelled = true;
    };
  }, [user]);

  // Refresh live countdowns every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  const isDoseTakenToday = (reminder: Reminder, t: string) => {
    const todayKey = `${today}_${t}`;
    return (
      Boolean(reminder.takenTimes?.includes(todayKey)) ||
      Boolean(reminder.takenTimes?.includes(t))
    );
  };

  const getDoseStatus = (reminder: Reminder, t: string) => {
    if (isDoseTakenToday(reminder, t)) return "taken";
    const [h, m] = t.split(":").map(Number);
    const doseTime = new Date(nowTick);
    doseTime.setHours(h, m, 0, 0);
    if (nowTick > doseTime.getTime()) return "missed";
    return "upcoming";
  };

  const getCountdownLabel = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    const nextDose = new Date(nowTick);
    nextDose.setHours(h, m, 0, 0);
    if (nextDose.getTime() <= nowTick) {
      nextDose.setDate(nextDose.getDate() + 1);
    }
    const diff = nextDose.getTime() - nowTick;
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
  };

  // Derived daily adherence metrics
  let totalDosesToday = 0;
  let takenDosesToday = 0;
  reminders.forEach((r) => {
    r.times?.forEach((t) => {
      totalDosesToday += 1;
      if (isDoseTakenToday(r, t)) {
        takenDosesToday += 1;
      }
    });
  });
  const adherence =
    totalDosesToday > 0
      ? Math.round((takenDosesToday / totalDosesToday) * 100)
      : 100;

  const handleAddDoseTime = (customTime?: string) => {
    const targetTime = customTime ?? time;
    if (!targetTime) return;
    if (doseTimes.includes(targetTime)) {
      if (!customTime) setTime("");
      return;
    }
    setDoseTimes((prev) => [...prev, targetTime].sort());
    setFormError(null);
    if (!customTime) setTime("");
  };

  const removeDoseTime = (t: string) => {
    setDoseTimes((prev) => prev.filter((dt) => dt !== t));
  };

  const handleAddReminder = async () => {
    if (!user) return;
    const trimmedName = medicineName.trim();
    const finalTimes =
      time && !doseTimes.includes(time)
        ? [...doseTimes, time].sort()
        : doseTimes;

    if (!trimmedName) {
      setFormError("Please enter a medication name.");
      return;
    }
    if (finalTimes.length === 0) {
      setFormError("Add at least one dose time.");
      return;
    }

    setFormError(null);
    setSaving(true);
    try {
      await addReminder(user.uid, trimmedName, dosage.trim(), finalTimes);
      setMedicineName("");
      setDosage("");
      setTime("");
      setDoseTimes([]);
      await fetchReminders();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!user) return;
    setReminders((prev) => prev.filter((r) => r.id !== id));
    await deleteReminder(user.uid, id);
    await fetchReminders();
  };

  const handleMarkTaken = async (reminder: Reminder, t: string) => {
    const todayKey = `${today}_${t}`;
    setReminders((prev) =>
      prev.map((r) =>
        r.id === reminder.id
          ? { ...r, takenTimes: [...(r.takenTimes || []), todayKey] }
          : r
      )
    );

    if (!user) return;
    try {
      await markDoseTaken(
        user.uid,
        reminder.id,
        todayKey,
        reminder.takenTimes || []
      );
    } catch (error) {
      console.error("Failed to mark dose as taken:", error);
      await fetchReminders();
    }
  };

  const handleDescribeMedicine = (name: string) => {
    router.push(`/dashboard/medicine?name=${encodeURIComponent(name)}`);
  };

  const startEditReminder = (reminder: Reminder) => {
    setEditingId(reminder.id);
    setEditMedicine(reminder.medicineName);
    setEditDosage(reminder.dosage || "");
  };

  const saveReminderEdit = async () => {
    if (!editingId || !user || !editMedicine.trim()) return;
    await updateReminder(user.uid, editingId, {
      medicineName: editMedicine.trim(),
      dosage: editDosage.trim(),
    });
    setEditingId(null);
    await fetchReminders();
  };

  const startEditTime = (reminderId: string, currentTime: string) => {
    setEditingTimeKey(`${reminderId}-${currentTime}`);
    setEditTimeValue(currentTime);
  };

  const saveTimeEdit = async (reminder: Reminder, oldTime: string) => {
    if (!user || !editTimeValue) return;
    const updatedTimes = reminder.times
      .map((t) => (t === oldTime ? editTimeValue : t))
      .sort();
    await updateReminder(user.uid, reminder.id, { times: updatedTimes });
    setEditingTimeKey(null);
    setEditTimeValue("");
    await fetchReminders();
  };

  const headerRingRadius = 26;
  const headerRingCirc = 2 * Math.PI * headerRingRadius;
  const headerRingOffset =
    headerRingCirc - (adherence / 100) * headerRingCirc;

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-10 sm:pb-16 animate-in fade-in duration-700">
      {/* ─── LIQUID-GLASS HEADER ─── */}
      <div className="glass-refraction relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 p-4 sm:p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)]">
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-500/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/[0.1] blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-500 p-[1.5px] shadow-lg shadow-blue-500/25 shrink-0">
              <div className="w-full h-full rounded-[10.5px] sm:rounded-[14.5px] bg-white dark:bg-[#0b1329] flex items-center justify-center">
                <Bell className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-700 to-emerald-600 dark:from-white dark:via-blue-300 dark:to-emerald-400 bg-clip-text text-transparent">
                  Medicine Reminders
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Daily Adherence
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1 max-w-2xl">
                Stay on schedule with multi-dose medication tracking, live countdowns, and daily compliance insights.
              </p>
            </div>
          </div>

          {/* Adherence Ring Card */}
          <div className="flex items-center gap-3 sm:gap-4 px-3.5 py-2.5 sm:px-5 sm:py-3.5 rounded-xl sm:rounded-2xl bg-white/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl shadow-sm shrink-0">
            <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
              <svg className="w-14 h-14 -rotate-90" viewBox="0 0 60 60">
                <circle
                  cx="30"
                  cy="30"
                  r={headerRingRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  className="text-slate-200/80 dark:text-white/[0.08]"
                />
                <circle
                  cx="30"
                  cy="30"
                  r={headerRingRadius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={headerRingCirc}
                  strokeDashoffset={headerRingOffset}
                  className="text-emerald-500 transition-all duration-700"
                />
              </svg>
              <span className="absolute text-xs font-extrabold text-slate-900 dark:text-white">
                {adherence}%
              </span>
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Today&apos;s Adherence
              </p>
              <p className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                {takenDosesToday} of {totalDosesToday} doses taken
              </p>
              <p className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {reminders.length} active{" "}
                {reminders.length === 1 ? "medication" : "medications"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MAIN WORKSPACE GRID ─── */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-7 items-start">
        {/* LEFT: ADD MEDICATION SCHEDULE */}
        <div className="xl:col-span-4">
          <div className="glass-refraction relative overflow-hidden rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-6 md:p-7 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.65)] space-y-5">
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Add Medication
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Configure dose times &amp; instructions
                  </p>
                </div>
              </div>
              <Pill className="w-5 h-5 text-slate-300 dark:text-slate-600" />
            </div>

            <div className="space-y-4">
              {/* Medication Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Pill className="w-3.5 h-3.5 text-blue-500" />
                  Medication Name
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    value={medicineName}
                    onChange={(e) => {
                      setMedicineName(e.target.value);
                      setFormError(null);
                    }}
                    placeholder="e.g. Metformin, Vitamin D3..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium bg-white/90 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all"
                  />
                </div>
              </div>

              {/* Dosage */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-indigo-500" />
                  Dosage &amp; Notes{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <input
                  value={dosage}
                  onChange={(e) => setDosage(e.target.value)}
                  placeholder="e.g. 500mg · After breakfast"
                  className="w-full px-4 py-3 rounded-xl text-sm font-medium bg-white/90 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all"
                />
              </div>

              {/* Dose Times */}
              <div className="space-y-2.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-500" />
                  Schedule Times
                </label>

                <div className="flex gap-2">
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="flex-1 px-4 py-2.5 rounded-xl text-sm font-bold bg-white/90 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddDoseTime()}
                    aria-label="Add dose time"
                    className="px-4 py-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500 hover:text-white font-bold text-xs inline-flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="flex flex-wrap gap-1.5">
                  {TIME_PRESETS.map((preset) => {
                    const selected = doseTimes.includes(preset.time);
                    return (
                      <button
                        key={preset.time}
                        type="button"
                        onClick={() => handleAddDoseTime(preset.time)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                          selected
                            ? "bg-blue-600 text-white border-blue-500"
                            : "bg-slate-100/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
                        }`}
                      >
                        {preset.label} ({formatDisplayTime(preset.time)})
                      </button>
                    );
                  })}
                </div>

                {/* Selected Time Chips */}
                {doseTimes.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {doseTimes.map((t) => (
                      <span
                        key={t}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs font-bold text-blue-700 dark:text-blue-300"
                      >
                        <Clock className="w-3 h-3" />
                        {formatDisplayTime(t)}
                        <button
                          type="button"
                          onClick={() => removeDoseTime(t)}
                          aria-label={`Remove ${t}`}
                          className="ml-0.5 text-blue-500 hover:text-rose-500 transition-colors cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {formError && (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleAddReminder}
                disabled={saving}
                className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-bold text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{saving ? "Saving Schedule..." : "Save Reminder"}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: ACTIVE MEDICATION REGIMEN */}
        <div className="xl:col-span-8 space-y-5">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Active Regimen
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-[11px] font-bold text-slate-600 dark:text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Live Schedule
            </span>
          </div>

          {reminders.length === 0 ? (
            <div className="glass-refraction rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#060d1f]/75 backdrop-blur-2xl p-12 md:p-16 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500/15 to-emerald-500/15 border border-blue-500/20 flex items-center justify-center mx-auto text-blue-600 dark:text-blue-400">
                <Pill className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  No Medications Scheduled
                </h3>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                  Add your first medication and dose times using the form on the left to start tracking daily adherence.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {reminders.map((reminder) => {
                const takenCount = reminder.times.filter((t) =>
                  isDoseTakenToday(reminder, t)
                ).length;
                const medPct =
                  reminder.times.length > 0
                    ? Math.round((takenCount / reminder.times.length) * 100)
                    : 0;
                const ringR = 24;
                const ringC = 2 * Math.PI * ringR;
                const ringOffset = ringC - (medPct / 100) * ringC;

                return (
                  <div
                    key={reminder.id}
                    className="glass-refraction group relative overflow-hidden rounded-3xl border border-white/85 dark:border-white/[0.09] bg-white/80 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-5 md:p-7 shadow-[0_18px_50px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] transition-all duration-300"
                  >
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 opacity-80" />

                    {/* Medication Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70 dark:border-white/[0.07]">
                      <div className="flex items-center gap-4">
                        <div className="relative w-14 h-14 flex items-center justify-center shrink-0">
                          <svg
                            className="w-14 h-14 -rotate-90"
                            viewBox="0 0 56 56"
                          >
                            <circle
                              cx="28"
                              cy="28"
                              r={ringR}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="5"
                              className="text-slate-200/80 dark:text-white/[0.08]"
                            />
                            <circle
                              cx="28"
                              cy="28"
                              r={ringR}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="5"
                              strokeLinecap="round"
                              strokeDasharray={ringC}
                              strokeDashoffset={ringOffset}
                              className={`transition-all duration-700 ${
                                medPct === 100
                                  ? "text-emerald-500"
                                  : "text-blue-600 dark:text-blue-400"
                              }`}
                            />
                          </svg>
                          <span className="absolute text-[11px] font-extrabold text-slate-900 dark:text-white">
                            {medPct}%
                          </span>
                        </div>

                        <div className="min-w-0">
                          {editingId === reminder.id ? (
                            <div className="flex flex-col gap-2">
                              <input
                                value={editMedicine}
                                onChange={(e) =>
                                  setEditMedicine(e.target.value)
                                }
                                className="px-3 py-1.5 rounded-xl text-base font-bold bg-white dark:bg-white/[0.05] border border-blue-500/40 text-slate-900 dark:text-white outline-none"
                              />
                              <input
                                value={editDosage}
                                onChange={(e) => setEditDosage(e.target.value)}
                                placeholder="Dosage instructions"
                                className="px-3 py-1 rounded-xl text-xs font-medium bg-white dark:bg-white/[0.05] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 outline-none"
                              />
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-wrap items-center gap-2">
                                <h3 className="text-lg md:text-xl font-extrabold text-slate-900 dark:text-white truncate">
                                  {reminder.medicineName}
                                </h3>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                                  {takenCount}/{reminder.times.length} Done
                                </span>
                              </div>
                              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium mt-0.5">
                                {reminder.dosage || "Daily prescribed schedule"}
                              </p>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Medication Actions */}
                      <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                        <button
                          onClick={() =>
                            handleDescribeMedicine(reminder.medicineName)
                          }
                          title="Inspect medicine details"
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 hover:bg-blue-600 hover:text-white text-xs font-bold transition-all cursor-pointer"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">Info</span>
                        </button>

                        {editingId === reminder.id ? (
                          <button
                            onClick={saveReminderEdit}
                            aria-label="Save changes"
                            className="p-2 rounded-xl bg-emerald-600 text-white shadow-sm hover:bg-emerald-500 transition-all cursor-pointer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                        ) : (
                          <button
                            onClick={() => startEditReminder(reminder)}
                            aria-label="Edit medication"
                            className="p-2 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 hover:bg-amber-500 hover:text-white transition-all cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(reminder.id)}
                          aria-label="Delete medication"
                          className="p-2 rounded-xl bg-rose-500/10 text-rose-500 border border-rose-500/20 hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Dose Slots Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-5">
                      {reminder.times.map((t) => {
                        const key = `${reminder.id}-${t}`;
                        const status = getDoseStatus(reminder, t);
                        const isTaken = status === "taken";
                        const isMissed = status === "missed";

                        return (
                          <div
                            key={key}
                            className={`group/slot relative flex items-center justify-between gap-3 p-4 rounded-2xl border transition-all duration-300 ${
                              isTaken
                                ? "bg-emerald-500/[0.06] border-emerald-500/25"
                                : isMissed
                                ? "bg-rose-500/[0.06] border-rose-500/25"
                                : "bg-white/85 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] hover:border-blue-500/35"
                            }`}
                          >
                            <div className="space-y-1.5 min-w-0">
                              <div className="flex items-center gap-2">
                                <Clock
                                  className={`w-4 h-4 shrink-0 ${
                                    isTaken
                                      ? "text-emerald-500"
                                      : isMissed
                                      ? "text-rose-500"
                                      : "text-blue-600 dark:text-blue-400"
                                  }`}
                                />
                                {editingTimeKey === key ? (
                                  <div className="flex items-center gap-1.5">
                                    <input
                                      type="time"
                                      value={editTimeValue}
                                      onChange={(e) =>
                                        setEditTimeValue(e.target.value)
                                      }
                                      autoFocus
                                      className="px-2 py-1 rounded-lg text-sm font-bold bg-white dark:bg-[#0b1329] border border-blue-500/40 text-slate-900 dark:text-white outline-none"
                                    />
                                    <button
                                      onClick={() => saveTimeEdit(reminder, t)}
                                      aria-label="Save time"
                                      className="p-1.5 rounded-lg bg-emerald-600 text-white cursor-pointer"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-2">
                                    <span className="text-lg font-extrabold text-slate-900 dark:text-white tracking-tight">
                                      {formatDisplayTime(t)}
                                    </span>
                                    {!isTaken && (
                                      <button
                                        onClick={() =>
                                          startEditTime(reminder.id, t)
                                        }
                                        title="Edit time"
                                        className="p-1 rounded-lg text-slate-400 hover:text-blue-600 opacity-0 group-hover/slot:opacity-100 transition-all cursor-pointer"
                                      >
                                        <Edit3 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>

                              <div>
                                {isTaken && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Taken today
                                  </span>
                                )}
                                {isMissed && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                                    <AlertCircle className="w-3.5 h-3.5" />
                                    Overdue
                                  </span>
                                )}
                                {status === "upcoming" && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                                    <Clock className="w-3 h-3" />
                                    Next in {getCountdownLabel(t)}
                                  </span>
                                )}
                              </div>
                            </div>

                            {!isTaken ? (
                              <button
                                onClick={() => handleMarkTaken(reminder, t)}
                                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-600/20 hover:shadow-blue-600/35 hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer"
                              >
                                Mark Taken
                              </button>
                            ) : (
                              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
                                <CheckCircle2 className="w-5 h-5" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ─── ADHERENCE INSIGHTS STRIP ─── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-refraction rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#060d1f]/75 backdrop-blur-2xl p-6 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Activity className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Consistent Timing
            </h3>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Taking medications at consistent intervals helps maintain steady therapeutic levels and reduces side-effect fluctuations.
          </p>
        </div>

        <div className="glass-refraction rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#060d1f]/75 backdrop-blur-2xl p-6 space-y-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Clinical Profile Sync
            </h3>
          </div>
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            Your adherence history is linked with CareCompass AI to help surface smarter medication &amp; symptom insights.
          </p>
        </div>

        <div className="glass-refraction rounded-3xl border border-white/80 dark:border-white/[0.08] bg-gradient-to-br from-blue-50/90 via-white/85 to-emerald-50/80 dark:from-blue-950/35 dark:via-[#060d1f]/85 dark:to-emerald-950/25 backdrop-blur-2xl p-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Daily Compliance
            </p>
            <p className="text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 bg-clip-text text-transparent mt-1">
              {adherence}%
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Verified Today
            </span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
            <Bell className="w-7 h-7" />
          </div>
        </div>
      </div>
    </div>
  );
}
