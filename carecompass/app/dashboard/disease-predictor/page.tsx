"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/authFetch";
import {
  Activity,
  MapPin,
  Clock,
  CheckCircle2,
  Microscope,
  Download,
  ArrowRight,
  Stethoscope,
  ChevronLeft,
  Search,
  History,
  Trash2,
  FileText,
  Sparkles,
  Thermometer,
  HeartPulse,
  Wind,
  Check,
  ShieldAlert,
  User as UserIcon,
  X,
  Brain,
  Building2,
  ListChecks,
  TrendingUp,
} from "lucide-react";
import { jsPDF } from "jspdf";
import { toPng } from "html-to-image";
import {
  saveDiseaseHistory,
  getDiseaseHistory,
  deleteDiseaseHistory,
  DiseaseHistory,
} from "@/services/diseaseService";

const SYMPTOM_CHIPS = [
  "Fever",
  "Cough",
  "Headache",
  "Fatigue",
  "Sore Throat",
  "Body Pain",
  "Nausea",
  "Vomiting",
  "Diarrhea",
  "Dizziness",
  "Chest Pain",
  "Shortness of Breath",
  "Rash",
  "Joint Pain",
  "Chills",
  "Nasal Congestion",
  "Loss of Taste",
  "Abdominal Pain",
  "Muscle Weakness",
];

const INDIAN_CITIES = [
  "Kolkata",
  "Delhi",
  "Mumbai",
  "Bangalore",
  "Chennai",
  "Hyderabad",
  "Pune",
  "Ahmedabad",
  "Jaipur",
  "Lucknow",
  "Bhopal",
  "Patna",
  "Chandigarh",
  "Bhubaneswar",
  "Guwahati",
  "Kochi",
  "Indore",
  "Nagpur",
  "Surat",
  "Visakhapatnam",
];

const PHASES = [
  { id: 1, label: "Symptoms", icon: Stethoscope },
  { id: 2, label: "Vitals", icon: Activity },
  { id: 3, label: "History", icon: History },
  { id: 4, label: "Region", icon: MapPin },
];

export default function DiseasePredictorPage() {
  const { user } = useAuth();
  const router = useRouter();
  const reportRef = useRef<HTMLDivElement>(null);

  // States
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [customSymptoms, setCustomSymptoms] = useState("");
  const [symptomSearch, setSymptomSearch] = useState("");
  const [location, setLocation] = useState("");
  const [allergy, setAllergy] = useState("");
  const [pastSurgery, setPastSurgery] = useState("");
  const [chronicIllness, setChronicIllness] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [severity, setSeverity] = useState<"Low" | "Moderate" | "High" | "">(
    ""
  );
  const [history, setHistory] = useState<DiseaseHistory[]>([]);
  const [expandedPrediction, setExpandedPrediction] =
    useState<DiseaseHistory | null>(null);
  const [step, setStep] = useState(1);
  const [isWorsening, setIsWorsening] = useState("No Change");
  const [duration, setDuration] = useState("1-2 days");
  const [medications, setMedications] = useState("");
  const [useManualLocation, setUseManualLocation] = useState(false);

  // Biometric States
  const [temperature, setTemperature] = useState("98.6");
  const [heartRate, setHeartRate] = useState("72");
  const [systolicBP, setSystolicBP] = useState("120");
  const [diastolicBP, setDiastolicBP] = useState("80");
  const [spo2, setSpo2] = useState("98");
  const [sleepLevel, setSleepLevel] = useState(7);
  const [stressLevel, setStressLevel] = useState(3);
  const [recentTravel, setRecentTravel] = useState("");

  // Derived Diagnostic Integrity score (0-100)
  const intensity =
    (selectedSymptoms.length > 0 ? 20 : 0) +
    (customSymptoms.length > 20 ? 20 : 0) +
    (location ? 20 : 0) +
    (allergy || medications || chronicIllness ? 20 : 0) +
    (temperature !== "98.6" || heartRate !== "72" || spo2 !== "98" ? 20 : 0);

  useEffect(() => {
    let cancelled = false;
    const loadHistory = async () => {
      if (!user) return;
      const data = await getDiseaseHistory(user.uid);
      if (!cancelled) {
        setHistory(data);
      }
    };
    void loadHistory();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const toggleSymptom = (symptom: string) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom)
        ? prev.filter((s) => s !== symptom)
        : [...prev, symptom]
    );
  };

  const handlePredict = async () => {
    if (!user) return;
    setLoading(true);
    setResult("");
    setSeverity("");
    setStep(5);

    try {
      const res = await authFetch("/api/ai/disease-predictor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          symptoms: selectedSymptoms,
          customText: customSymptoms,
          location,
          biometrics: {
            temperature,
            heartRate,
            bloodPressure: `${systolicBP}/${diastolicBP}`,
            spo2,
            sleepLevel,
            stressLevel,
          },
          qa: {
            allergies: !!allergy,
            surgeries: !!pastSurgery,
            chronicConditions: chronicIllness ? [chronicIllness] : [],
            duration,
            isWorsening,
            medications,
            recentTravel,
          },
        }),
      });

      const data = await res.json();
      const predictionText = data?.prediction || "Internal Error.";
      const severityLevel = data?.severity || "Low";

      setResult(predictionText);
      setSeverity(severityLevel);

      await saveDiseaseHistory(user.uid, {
        symptoms: selectedSymptoms,
        customText: customSymptoms,
        location,
        qa: {
          allergies: !!allergy,
          surgeries: !!pastSurgery,
          chronicConditions: chronicIllness ? [chronicIllness] : [],
          recentTravel,
          biometrics: {
            temperature,
            heartRate,
            spo2,
            bloodPressure: `${systolicBP}/${diastolicBP}`,
            sleepLevel,
            stressLevel,
          },
        },
        severity: severityLevel,
        prediction: predictionText,
      });

      const updatedHistory = await getDiseaseHistory(user.uid);
      setHistory(updatedHistory);
    } catch (error) {
      console.error(error);
      setResult("Engine Error. Please try later.");
    }
    setLoading(false);
  };

  const downloadReport = async () => {
    if (!reportRef.current) return;
    try {
      const dataUrl = await toPng(reportRef.current, {
        cacheBust: true,
        quality: 1,
      });
      const pdf = new jsPDF("p", "mm", "a4");
      const imgWidth = 190;
      const imgHeight =
        (reportRef.current.offsetHeight * imgWidth) /
        reportRef.current.offsetWidth;
      pdf.addImage(dataUrl, "PNG", 10, 10, imgWidth, imgHeight);
      pdf.save(`CareCompass_Health_Analysis_${new Date().getTime()}.pdf`);
    } catch (err) {
      console.error("PDF Fail", err);
    }
  };

  const nextStep = () => setStep((s) => Math.min(s + 1, 4));
  const prevStep = () => setStep((s) => Math.max(s - 1, 1));

  const getRiskColor = (level: string) => {
    if (level === "High")
      return "from-rose-600 to-red-600 shadow-rose-500/25";
    if (level === "Moderate")
      return "from-amber-500 to-orange-600 shadow-amber-500/25";
    return "from-emerald-500 to-teal-600 shadow-emerald-500/25";
  };

  const getRecommendedSpecialist = (text: string) => {
    const match = text.match(/Recommended Specialist\*\*:\s*([^*>\n]+)/i);
    if (!match) return "General Physician";
    const parts = match[1].split("(");
    if (parts.length > 1) {
      return parts[1].replace(")", "").trim();
    }
    return parts[0].trim();
  };

  const getTopDoctorName = (text: string) => {
    const match = text.match(/Recommended Specialist\*\*:\s*([^*>\n]+)/i);
    if (!match) return "";
    const name = match[1].split("(")[0].trim();
    return name.toLowerCase().includes("consult") ? "" : name;
  };

  const filteredSymptoms = SYMPTOM_CHIPS.filter((s) =>
    s.toLowerCase().includes(symptomSearch.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-10 sm:pb-16 animate-in fade-in duration-700">
      {/* ─── LIQUID-GLASS CLINICAL HEADER ─── */}
      <div className="glass-refraction relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 p-4 sm:p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)]">
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />
        <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/[0.09] blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 sm:space-y-2.5">
            <div className="flex items-center gap-3 sm:gap-3.5">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-emerald-500 p-[1.5px] shadow-lg shadow-blue-500/25 shrink-0">
                <div className="w-full h-full rounded-[10.5px] sm:rounded-[14.5px] bg-white dark:bg-[#0b1329] flex items-center justify-center">
                  <Microscope className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-700 to-emerald-600 dark:from-white dark:via-blue-300 dark:to-emerald-400 bg-clip-text text-transparent">
                    AI Disease Predictor
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                    <Sparkles className="w-3 h-3" />
                    Multi-Vector Triage
                  </span>
                </div>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1 max-w-2xl">
                  Synthesizing symptoms, biometric vitals, medical history, and regional epidemiology for non-diagnostic clinical clarity.
                </p>
              </div>
            </div>
          </div>

          {/* Diagnostic Integrity Meter */}
          <div className="flex items-center gap-3 sm:gap-4 px-3.5 py-2.5 sm:px-5 sm:py-3.5 rounded-xl sm:rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl shadow-sm shrink-0">
            <div className="space-y-1.5 min-w-[150px]">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-slate-500 dark:text-slate-400">
                  Data Completeness
                </span>
                <span className="text-blue-600 dark:text-emerald-400">
                  {intensity}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 transition-all duration-700"
                  style={{ width: `${intensity}%` }}
                />
              </div>
            </div>
            {selectedSymptoms.length > 0 && (
              <div className="pl-4 border-l border-slate-200/80 dark:border-white/[0.08] text-center">
                <p className="text-lg font-extrabold text-slate-900 dark:text-white leading-none">
                  {selectedSymptoms.length}
                </p>
                <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                  Symptoms
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ─── CONNECTED PHASE STEPPER ─── */}
      {step <= 4 && (
        <div className="px-2 md:px-6">
          <div className="max-w-3xl mx-auto flex items-center justify-between relative">
            {/* Connecting Track */}
            <div className="absolute left-8 right-8 top-6 h-[2px] bg-slate-200/80 dark:bg-white/[0.08] -z-0" />
            <div
              className="absolute left-8 top-6 h-[2px] bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500 -z-0"
              style={{
                width: `calc(${((step - 1) / 3) * 100}% - ${
                  step === 1 ? "0px" : "4rem"
                })`,
              }}
            />

            {PHASES.map((phase) => {
              const Icon = phase.icon;
              const isCompleted = step > phase.id;
              const isCurrent = step === phase.id;
              return (
                <button
                  key={phase.id}
                  onClick={() => phase.id <= step && setStep(phase.id)}
                  className={`relative z-10 flex flex-col items-center gap-2 group ${
                    phase.id <= step ? "cursor-pointer" : "cursor-default"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 border ${
                      isCurrent
                        ? "bg-gradient-to-br from-blue-600 to-indigo-600 border-blue-400/50 text-white shadow-lg shadow-blue-600/30 scale-110"
                        : isCompleted
                        ? "bg-emerald-500 border-emerald-400 text-white shadow-md shadow-emerald-500/20"
                        : "bg-white/90 dark:bg-[#0b1329] border-slate-200/80 dark:border-white/[0.08] text-slate-400"
                    }`}
                  >
                    {isCompleted ? (
                      <Check className="w-5 h-5" />
                    ) : (
                      <Icon className="w-5 h-5" />
                    )}
                  </div>
                  <span
                    className={`text-[11px] font-bold tracking-wide transition-colors ${
                      isCurrent
                        ? "text-blue-600 dark:text-blue-400"
                        : isCompleted
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-slate-400 dark:text-slate-500"
                    }`}
                  >
                    {phase.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── MAIN DIAGNOSTIC WORKSPACE ─── */}
      {step <= 4 && (
        <div className="glass-refraction relative overflow-hidden rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 p-6 md:p-10 shadow-[0_24px_70px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_30px_80px_-15px_rgba(0,0,0,0.7)]">
          <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

          <div className="relative z-10 min-h-[380px] flex flex-col">
            {/* STEP 1: SYMPTOMS */}
            {step === 1 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      Select Your Symptoms
                    </h2>
                    <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                      Tap all physiological symptoms you are currently experiencing.
                    </p>
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={symptomSearch}
                      onChange={(e) => setSymptomSearch(e.target.value)}
                      placeholder="Filter symptoms..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl text-xs font-medium bg-white/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {filteredSymptoms.map((s) => {
                    const active = selectedSymptoms.includes(s);
                    return (
                      <button
                        key={s}
                        onClick={() => toggleSymptom(s)}
                        className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs font-semibold transition-all duration-200 cursor-pointer ${
                          active
                            ? "bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-500 text-white shadow-md shadow-blue-600/25 scale-[1.02]"
                            : "bg-white/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-blue-500/40 hover:bg-white dark:hover:bg-white/[0.06]"
                        }`}
                      >
                        <Activity
                          className={`w-3.5 h-3.5 ${
                            active ? "text-emerald-300" : "text-slate-400"
                          }`}
                        />
                        <span>{s}</span>
                        {active && <Check className="w-3.5 h-3.5 ml-0.5" />}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-2 pt-2">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Additional Symptom Notes{" "}
                    <span className="font-normal text-slate-400">
                      (optional)
                    </span>
                  </label>
                  <textarea
                    rows={4}
                    value={customSymptoms}
                    onChange={(e) => setCustomSymptoms(e.target.value)}
                    placeholder="Describe onset timing, severity changes, or anything else you've noticed..."
                    className="w-full bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] rounded-2xl px-4 py-3.5 text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all resize-none"
                  />
                </div>
              </div>
            )}

            {/* STEP 2: BIOMETRIC VITALS */}
            {step === 2 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Biometric Vitals
                  </h2>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Enter your latest readings or keep default baseline values.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <BiometricInput
                    label="Body Temperature"
                    value={temperature}
                    setValue={setTemperature}
                    icon={<Thermometer className="w-4 h-4 text-rose-500" />}
                    unit="°F"
                  />
                  <BiometricInput
                    label="Heart Rate"
                    value={heartRate}
                    setValue={setHeartRate}
                    icon={<HeartPulse className="w-4 h-4 text-blue-500" />}
                    unit="BPM"
                  />
                  <BiometricInput
                    label="Oxygen Saturation"
                    value={spo2}
                    setValue={setSpo2}
                    icon={<Wind className="w-4 h-4 text-emerald-500" />}
                    unit="SpO2 %"
                  />

                  {/* Blood Pressure */}
                  <div className="p-4 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-2.5">
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-indigo-500" />
                      Blood Pressure (mmHg)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        value={systolicBP}
                        onChange={(e) => setSystolicBP(e.target.value)}
                        placeholder="120"
                        className="w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] py-2.5 px-3 rounded-xl text-center text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50"
                      />
                      <span className="text-slate-400 font-bold">/</span>
                      <input
                        value={diastolicBP}
                        onChange={(e) => setDiastolicBP(e.target.value)}
                        placeholder="80"
                        className="w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] py-2.5 px-3 rounded-xl text-center text-sm font-bold text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                  </div>

                  {/* Sleep Quality */}
                  <div className="p-4 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Sleep Quality
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400">
                        {sleepLevel}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={sleepLevel}
                      onChange={(e) => setSleepLevel(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-blue-600"
                    />
                  </div>

                  {/* Stress Level */}
                  <div className="p-4 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Stress Level
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-xs font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400">
                        {stressLevel}/10
                      </span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={stressLevel}
                      onChange={(e) => setStressLevel(parseInt(e.target.value))}
                      className="w-full h-2 bg-slate-200 dark:bg-white/10 rounded-lg appearance-none cursor-pointer accent-rose-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: CLINICAL HISTORY */}
            {step === 3 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Medical Context &amp; Progression
                  </h2>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Provide symptom timeline, medications, and pre-existing conditions.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-5">
                    <div className="space-y-2.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-blue-500" />
                        Symptom Duration
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                        {["< 24h", "1-2 days", "3-7 days", "7+ days"].map(
                          (d) => (
                            <button
                              key={d}
                              onClick={() => setDuration(d)}
                              className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                                duration === d
                                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-500 text-white shadow-md shadow-blue-600/20"
                                  : "bg-white/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-blue-500/40"
                              }`}
                            >
                              {d}
                            </button>
                          )
                        )}
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Symptom Trend
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {[
                          "No Change",
                          "Slightly Worsening",
                          "Severely Worsening",
                        ].map((opt) => (
                          <button
                            key={opt}
                            onClick={() => setIsWorsening(opt)}
                            className={`py-2.5 px-3 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                              isWorsening === opt
                                ? opt === "Severely Worsening"
                                  ? "bg-rose-600 border-rose-500 text-white shadow-md shadow-rose-600/20"
                                  : "bg-gradient-to-r from-blue-600 to-indigo-600 border-blue-500 text-white shadow-md shadow-blue-600/20"
                                : "bg-white/80 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08] text-slate-700 dark:text-slate-300 hover:border-blue-500/40"
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Current Medications
                      </label>
                      <textarea
                        value={medications}
                        onChange={(e) => setMedications(e.target.value)}
                        placeholder="List any current prescriptions or OTC medicines..."
                        rows={3}
                        className="w-full bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] rounded-2xl px-4 py-3 text-xs md:text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 resize-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Known Allergies
                      </label>
                      <input
                        value={allergy}
                        onChange={(e) => setAllergy(e.target.value)}
                        placeholder="e.g. Penicillin, Dust, Peanuts"
                        className="w-full bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] px-4 py-3 rounded-xl text-xs md:text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Chronic Conditions
                      </label>
                      <input
                        value={chronicIllness}
                        onChange={(e) => setChronicIllness(e.target.value)}
                        placeholder="e.g. Asthma, Diabetes, Hypertension"
                        className="w-full bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] px-4 py-3 rounded-xl text-xs md:text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Past Surgeries
                      </label>
                      <input
                        value={pastSurgery}
                        onChange={(e) => setPastSurgery(e.target.value)}
                        placeholder="e.g. Appendectomy (optional)"
                        className="w-full bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] px-4 py-3 rounded-xl text-xs md:text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                        Recent Travel
                      </label>
                      <input
                        value={recentTravel}
                        onChange={(e) => setRecentTravel(e.target.value)}
                        placeholder="Any recent domestic or international travel"
                        className="w-full bg-white/85 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] px-4 py-3 rounded-xl text-xs md:text-sm font-medium text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 4: REGION & REVIEW */}
            {step === 4 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    Regional Context &amp; Final Review
                  </h2>
                  <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Select your region so seasonal and environmental patterns can be factored in.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-7 p-6 rounded-2xl bg-gradient-to-br from-emerald-500/[0.08] via-blue-500/[0.04] to-transparent border border-emerald-500/20 space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-emerald-500" />
                        City / Region
                      </label>
                      <button
                        onClick={() => setUseManualLocation((prev) => !prev)}
                        className="text-[11px] font-bold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                      >
                        {useManualLocation
                          ? "Choose from list"
                          : "Enter manually"}
                      </button>
                    </div>

                    {!useManualLocation ? (
                      <select
                        value={location}
                        onChange={(e) =>
                          e.target.value === "manual"
                            ? setUseManualLocation(true)
                            : setLocation(e.target.value)
                        }
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-white/90 dark:bg-[#0b1329] text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-emerald-500/50"
                      >
                        <option value="">Select Indian City...</option>
                        {INDIAN_CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                        <option value="manual">Enter Custom Location</option>
                      </select>
                    ) : (
                      <input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Enter city or region..."
                        className="w-full px-4 py-3.5 rounded-xl border border-slate-200/80 dark:border-white/[0.1] bg-white/90 dark:bg-[#0b1329] text-sm font-semibold text-slate-900 dark:text-white outline-none focus:border-emerald-500/50"
                      />
                    )}

                    <p className="text-[11px] text-emerald-700 dark:text-emerald-400/80 font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      Regional epidemiology &amp; seasonal weather weighting active
                    </p>
                  </div>

                  {/* Quick Pre-Run Summary */}
                  <div className="lg:col-span-5 p-5 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Assessment Summary
                    </h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Symptoms</span>
                        <span className="font-bold text-slate-900 dark:text-white text-right">
                          {selectedSymptoms.length > 0
                            ? `${selectedSymptoms.length} selected`
                            : customSymptoms
                            ? "Custom notes"
                            : "None yet"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Vitals</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {temperature}°F · {heartRate} BPM · {spo2}%
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500">Duration</span>
                        <span className="font-bold text-slate-900 dark:text-white">
                          {duration} ({isWorsening})
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Navigation Footer */}
          <div className="mt-8 pt-6 border-t border-slate-200/70 dark:border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3">
            {step > 1 ? (
              <button
                onClick={prevStep}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-bold text-xs border border-slate-200/90 dark:border-white/[0.1] bg-white/80 dark:bg-white/[0.04] text-slate-700 dark:text-slate-200 hover:border-blue-500/40 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                onClick={nextStep}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs md:text-sm shadow-lg shadow-blue-600/25 hover:shadow-blue-600/40 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <span>Continue to {PHASES[step].label}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handlePredict}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-bold text-sm shadow-xl shadow-blue-600/25 hover:-translate-y-0.5 transition-all cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Run AI Assessment</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ─── STEP 5: LOADING STATE ─── */}
      {step === 5 && loading && (
        <div className="glass-refraction relative rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-12 md:p-24 text-center space-y-6 shadow-2xl">
          <div className="relative w-28 h-28 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-blue-500/15 animate-ping" />
            <div className="absolute inset-1 rounded-full border-4 border-t-blue-600 border-r-indigo-500/30 border-b-emerald-500/30 border-l-transparent animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Activity className="w-10 h-10 text-blue-600 dark:text-blue-400 animate-pulse" />
            </div>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-700 to-emerald-600 dark:from-white dark:via-blue-300 dark:to-emerald-400 bg-clip-text text-transparent">
              Synthesizing Clinical Markers
            </h2>
            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium">
              Evaluating symptom clusters, vitals, and regional health patterns...
            </p>
          </div>
        </div>
      )}

      {/* ─── STEP 5: FINAL CLINICAL REPORT ─── */}
      {step === 5 && !loading && result && (
        <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              New Assessment
            </button>
            <button
              onClick={downloadReport}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs md:text-sm shadow-lg shadow-emerald-600/25 hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export Clinical PDF
            </button>
          </div>

          <div
            ref={reportRef}
            className="glass-refraction relative rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/85 dark:bg-[#060d1f]/85 backdrop-blur-2xl p-6 md:p-10 shadow-2xl overflow-hidden space-y-7"
          >
            <div className="pointer-events-none absolute top-0 right-0 p-8 opacity-[0.04]">
              <Stethoscope className="w-48 h-48" />
            </div>

            {/* Report Top Summary */}
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-slate-200/70 dark:border-white/[0.08]">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-2 text-blue-600 dark:text-blue-400">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    AI Clinical Assessment
                  </span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  Diagnostic Synthesis Report
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Generated on {new Date().toLocaleString()}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3.5">
                <div
                  className={`px-5 py-3.5 rounded-2xl bg-gradient-to-br ${getRiskColor(
                    severity
                  )} text-white shadow-lg`}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                    Severity Calibration
                  </p>
                  <p className="text-lg font-extrabold mt-0.5">
                    {severity} Priority
                  </p>
                </div>

                <div className="px-5 py-3.5 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                      Specialist Lead
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <UserIcon className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-[160px]">
                        {getTopDoctorName(result) ||
                          getRecommendedSpecialist(result)}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      const docName = getTopDoctorName(result);
                      const specName = getRecommendedSpecialist(result);
                      router.push(
                        `/dashboard/chat?context=briefing&specialist=${encodeURIComponent(
                          specName
                        )}&doctor=${encodeURIComponent(docName)}`
                      );
                    }}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold hover:opacity-95 transition-all shadow-md shadow-blue-600/20 whitespace-nowrap cursor-pointer"
                  >
                    AI Briefing
                  </button>
                </div>
              </div>
            </div>

            {/* Clinical Context Snapshot */}
            <div className="relative z-10 grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              {[
                { label: "Location", value: location || "General Region" },
                { label: "Duration", value: duration },
                { label: "Progression", value: isWorsening },
                {
                  label: "Medical History",
                  value: allergy || chronicIllness ? "Active Factors" : "Nominal",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-2xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {stat.label}
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Structured Visual Report Body */}
            <div className="relative z-10">
              <ReportRenderer content={result} />
            </div>

            {/* Disclaimer */}
            <div className="relative z-10 flex items-center gap-3 p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <p className="text-xs font-semibold leading-relaxed">
                Informational non-diagnostic guidance only. Always consult a qualified physician for medical decisions or emergencies.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ─── DIAGNOSTIC LEDGER (HISTORY) ─── */}
      {history.length > 0 && (
        <div className="space-y-5">
          <div className="flex items-center gap-3 px-1">
            <History className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <h2 className="text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Past Assessments
            </h2>
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {history.slice(0, 6).map((item) => {
              const isHigh = item.severity === "High";
              const isMod = item.severity === "Moderate";
              const accentTop = isHigh
                ? "from-rose-500 via-red-500 to-orange-500"
                : isMod
                ? "from-amber-500 via-orange-500 to-yellow-500"
                : "from-emerald-500 via-teal-500 to-cyan-500";
              const glowColor = isHigh
                ? "bg-rose-500/15"
                : isMod
                ? "bg-amber-500/15"
                : "bg-emerald-500/15";
              const dateLabel = item.createdAt?.toDate
                ? item.createdAt
                    .toDate()
                    .toLocaleDateString([], { month: "short", day: "numeric" })
                : "Recent";
              const symptomsList = item.symptoms || [];

              return (
                <div
                  key={item.id}
                  className="group relative overflow-hidden rounded-3xl border border-white/85 dark:border-white/[0.09] bg-white/80 dark:bg-[#0b1329]/80 backdrop-blur-2xl p-5 transition-all duration-300 hover:bg-white dark:hover:bg-[#0f1936] hover:-translate-y-1 hover:shadow-[0_20px_50px_-12px_rgba(15,23,42,0.18)] dark:hover:shadow-[0_24px_60px_-12px_rgba(0,0,0,0.65)] flex flex-col justify-between"
                >
                  {/* Top Accent Hairline */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${accentTop} opacity-80 group-hover:opacity-100 transition-opacity`}
                  />
                  {/* Hover Corner Glow */}
                  <div
                    className={`pointer-events-none absolute -right-10 -top-10 w-28 h-28 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${glowColor}`}
                  />

                  <div className="relative space-y-4">
                    {/* Top Row */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center border ${
                            isHigh
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                              : isMod
                              ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                              : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                          }`}
                        >
                          <Activity className="w-4 h-4" />
                        </div>
                        <div>
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                              isHigh
                                ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20"
                                : isMod
                                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                                : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                            }`}
                          >
                            {item.severity} Risk
                          </span>
                        </div>
                      </div>

                      <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {dateLabel}
                      </span>
                    </div>

                    {/* Symptom Pills */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap gap-1.5 min-h-[28px]">
                        {symptomsList.length > 0 ? (
                          <>
                            {symptomsList.slice(0, 3).map((sym) => (
                              <span
                                key={sym}
                                className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100/90 dark:bg-white/[0.06] text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-white/[0.06]"
                              >
                                {sym}
                              </span>
                            ))}
                            {symptomsList.length > 3 && (
                              <span className="px-2 py-1 rounded-lg text-[11px] font-bold bg-blue-500/10 text-blue-600 dark:text-blue-400">
                                +{symptomsList.length - 3}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            Clinical Assessment
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                        <span className="truncate">
                          {item.location || "General Region"}
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="relative flex items-center gap-2 mt-5 pt-4 border-t border-slate-200/60 dark:border-white/[0.06]">
                    <button
                      onClick={() => {
                        setResult(item.prediction);
                        setSeverity(item.severity || "");
                        setStep(5);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold shadow-md shadow-blue-600/20 hover:shadow-blue-600/35 transition-all cursor-pointer"
                    >
                      <Search className="w-3.5 h-3.5" />
                      View Report
                    </button>
                    <button
                      onClick={async () => {
                        if (!user) return;
                        await deleteDiseaseHistory(user.uid, item.id);
                        setHistory(await getDiseaseHistory(user.uid));
                      }}
                      aria-label="Delete assessment"
                      className="p-2.5 rounded-xl bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white border border-rose-500/15 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── ARCHIVE OVERLAY ─── */}
      {expandedPrediction && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8 isolate">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-xl"
            onClick={() => setExpandedPrediction(null)}
          />
          <div className="relative bg-white/95 dark:bg-[#060d1f]/95 backdrop-blur-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto rounded-3xl p-6 md:p-10 shadow-2xl border border-white/20">
            <button
              onClick={() => setExpandedPrediction(null)}
              aria-label="Close report"
              className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center bg-slate-100 dark:bg-white/[0.06] rounded-xl text-slate-600 dark:text-slate-300 hover:bg-rose-500 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white">
                    Archived Assessment
                  </h2>
                  <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    ID: {expandedPrediction.id.slice(0, 8)}
                  </p>
                </div>
              </div>

              <ReportRenderer content={expandedPrediction.prediction} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface BiometricInputProps {
  label: string;
  value: string;
  setValue: (val: string) => void;
  icon: ReactNode;
  unit: string;
}

function BiometricInput({
  label,
  value,
  setValue,
  icon,
  unit,
}: BiometricInputProps) {
  return (
    <div className="p-4 rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] space-y-2.5">
      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
        {icon}
        {label}
      </label>
      <div className="relative">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] pl-3.5 pr-14 py-2.5 rounded-xl text-sm font-bold text-slate-900 dark:text-white outline-none focus:border-blue-500/50 transition-all"
        />
        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 uppercase">
          {unit}
        </span>
      </div>
    </div>
  );
}

interface ParsedCondition {
  name: string;
  percentage: number;
}

interface ParsedSection {
  title: string;
  body: string;
}

function getSectionStyle(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("red flag") || lower.includes("immediate care")) {
    return {
      icon: ShieldAlert,
      cardClass:
        "bg-gradient-to-br from-rose-50/90 via-white/90 to-red-50/60 dark:from-rose-950/30 dark:via-[#0b1329]/90 dark:to-red-950/20 border-rose-200/90 dark:border-rose-500/25",
      iconWrap:
        "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25",
      titleColor: "text-rose-700 dark:text-rose-300",
    };
  }
  if (lower.includes("next step") || lower.includes("strategic")) {
    return {
      icon: ListChecks,
      cardClass:
        "bg-gradient-to-br from-emerald-50/80 via-white/90 to-teal-50/50 dark:from-emerald-950/25 dark:via-[#0b1329]/90 dark:to-teal-950/15 border-emerald-200/80 dark:border-emerald-500/20",
      iconWrap:
        "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
      titleColor: "text-slate-900 dark:text-white",
    };
  }
  if (lower.includes("differential")) {
    return {
      icon: Brain,
      cardClass:
        "bg-gradient-to-br from-indigo-50/80 via-white/90 to-violet-50/50 dark:from-indigo-950/25 dark:via-[#0b1329]/90 dark:to-violet-950/15 border-indigo-200/80 dark:border-indigo-500/20",
      iconWrap:
        "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/25",
      titleColor: "text-slate-900 dark:text-white",
    };
  }
  if (lower.includes("regional") || lower.includes("physician") || lower.includes("referral")) {
    return {
      icon: Building2,
      cardClass:
        "bg-gradient-to-br from-sky-50/80 via-white/90 to-blue-50/50 dark:from-sky-950/25 dark:via-[#0b1329]/90 dark:to-blue-950/15 border-sky-200/80 dark:border-sky-500/20",
      iconWrap:
        "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25",
      titleColor: "text-slate-900 dark:text-white",
    };
  }
  return {
    icon: Activity,
    cardClass:
      "bg-white/85 dark:bg-white/[0.03] border-slate-200/80 dark:border-white/[0.08]",
    iconWrap:
      "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/25",
    titleColor: "text-slate-900 dark:text-white",
  };
}

function cleanHeadingTitle(raw: string): string {
  return raw
    .replace(/^#{1,4}\s*/, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/:$/, "")
    .trim();
}

function ReportRenderer({ content }: { content: string }) {
  // Remove trailing disclaimer blockquote if present (already rendered in dedicated banner)
  const sanitized = content
    .replace(/>\s*⚠️?\s*\*{0,2}Clinical Disclaimer\*{0,2}:[\s\S]*$/i, "")
    .trim();

  // Extract likelihood conditions (e.g. "1. **Condition** — 45%" or "1. Condition — 45%")
  const conditions: ParsedCondition[] = [];
  const conditionRegex =
    /^\s*\d+\.\s*\*{0,2}([^—–\-\n*]+?)\*{0,2}\s*[—–-]\s*(\d{1,3})\s*%/gm;
  let match: RegExpExecArray | null;
  while ((match = conditionRegex.exec(sanitized)) !== null) {
    const pct = Math.min(100, Math.max(0, parseInt(match[2], 10)));
    conditions.push({
      name: match[1].trim(),
      percentage: pct,
    });
  }

  // Split into sections by markdown headings or emoji-prefixed Possible Conditions line
  const lines = sanitized.split(/\r?\n/);
  const sections: ParsedSection[] = [];
  let currentTitle = "";
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed === "---") continue;

    const isHeading =
      /^#{1,4}\s+/.test(trimmed) ||
      /^🔎\s*Possible Conditions/i.test(trimmed);

    if (isHeading) {
      if (currentTitle || currentLines.length > 0) {
        sections.push({
          title: currentTitle,
          body: currentLines.join("\n").trim(),
        });
      }
      currentTitle = cleanHeadingTitle(trimmed);
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }

  if (currentTitle || currentLines.length > 0) {
    sections.push({
      title: currentTitle,
      body: currentLines.join("\n").trim(),
    });
  }

  // Filter out the likelihood section from regular cards if we extracted structured conditions
  const detailSections = sections.filter((sec) => {
    const lower = sec.title.toLowerCase();
    if (
      conditions.length > 0 &&
      (lower.includes("possible conditions") ||
        lower.includes("likelihood probability"))
    ) {
      return false;
    }
    return sec.body.length > 0;
  });

  if (conditions.length === 0 && detailSections.length === 0) {
    return (
      <div className="rounded-2xl bg-white/80 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/[0.08] p-6">
        <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── LIKELIHOOD PROBABILITY CARDS ─── */}
      {conditions.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Possible Conditions &amp; Likelihood
              </h3>
            </div>
            <span className="text-[11px] font-semibold text-slate-400">
              AI Probability Estimate
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {conditions.slice(0, 3).map((cond, idx) => {
              const cardThemes = [
                {
                  label: "Primary Match",
                  surface:
                    "bg-gradient-to-br from-blue-50/95 via-white/95 to-emerald-50/75 dark:from-blue-950/40 dark:via-[#0b1329]/95 dark:to-emerald-950/30 border-blue-200/90 dark:border-blue-500/30",
                  topBar: "from-blue-600 via-indigo-500 to-emerald-500",
                  badge:
                    "bg-blue-600 text-white shadow-sm shadow-blue-600/25",
                  ringColor: "text-blue-600 dark:text-blue-400",
                  glow: "bg-blue-500/15",
                },
                {
                  label: "Secondary Match",
                  surface:
                    "bg-gradient-to-br from-indigo-50/90 via-white/95 to-violet-50/60 dark:from-indigo-950/35 dark:via-[#0b1329]/95 dark:to-violet-950/25 border-indigo-200/85 dark:border-indigo-500/25",
                  topBar: "from-indigo-500 to-violet-500",
                  badge:
                    "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-500/25",
                  ringColor: "text-indigo-600 dark:text-indigo-400",
                  glow: "bg-indigo-500/15",
                },
                {
                  label: "Possible Match",
                  surface:
                    "bg-gradient-to-br from-sky-50/90 via-white/95 to-teal-50/60 dark:from-sky-950/35 dark:via-[#0b1329]/95 dark:to-teal-950/25 border-teal-200/85 dark:border-teal-500/25",
                  topBar: "from-sky-500 to-teal-500",
                  badge:
                    "bg-teal-500/15 text-teal-700 dark:text-teal-300 border border-teal-500/25",
                  ringColor: "text-teal-600 dark:text-teal-400",
                  glow: "bg-teal-500/15",
                },
              ];
              const theme = cardThemes[idx] || cardThemes[2];
              const radius = 20;
              const circumference = 2 * Math.PI * radius;
              const offset =
                circumference - (cond.percentage / 100) * circumference;

              return (
                <div
                  key={cond.name}
                  className={`group relative overflow-hidden p-5 rounded-3xl border shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between gap-4 ${theme.surface}`}
                >
                  {/* Top Accent Bar */}
                  <div
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.topBar}`}
                  />
                  {/* Hover Ambient Glow */}
                  <div
                    className={`pointer-events-none absolute -right-8 -top-8 w-24 h-24 rounded-full blur-2xl opacity-40 group-hover:opacity-90 transition-opacity ${theme.glow}`}
                  />

                  <div className="relative flex items-center justify-between gap-3">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${theme.badge}`}
                    >
                      #{idx + 1} · {theme.label}
                    </span>

                    {/* Circular Probability Gauge */}
                    <div className="relative w-12 h-12 flex items-center justify-center shrink-0">
                      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                        <circle
                          cx="24"
                          cy="24"
                          r={radius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          className="text-slate-200/80 dark:text-white/[0.08]"
                        />
                        <circle
                          cx="24"
                          cy="24"
                          r={radius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="4"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={offset}
                          className={`${theme.ringColor} transition-all duration-700`}
                        />
                      </svg>
                      <span className="absolute text-[11px] font-extrabold text-slate-900 dark:text-white">
                        {cond.percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="relative space-y-2.5">
                    <p className="text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                      {cond.name}
                    </p>
                    <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${theme.topBar} transition-all duration-700`}
                        style={{ width: `${cond.percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ─── STRUCTURED CLINICAL INSIGHT CARDS ─── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {detailSections.map((sec, i) => {
          const style = getSectionStyle(sec.title);
          const Icon = style.icon;
          const isWide =
            sec.title.toLowerCase().includes("red flag") ||
            sec.title.toLowerCase().includes("regional") ||
            (i === detailSections.length - 1 && detailSections.length % 2 === 1);

          return (
            <div
              key={`${sec.title}-${i}`}
              className={`p-5 rounded-2xl border backdrop-blur-xl shadow-sm space-y-3 ${
                isWide ? "md:col-span-2" : ""
              } ${style.cardClass}`}
            >
              {sec.title && (
                <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-200/60 dark:border-white/[0.06]">
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${style.iconWrap}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <h3 className={`text-sm md:text-base font-bold ${style.titleColor}`}>
                    {sec.title}
                  </h3>
                </div>
              )}

              <div className="prose prose-sm dark:prose-invert max-w-none prose-p:text-slate-700 dark:prose-p:text-slate-200 prose-p:leading-relaxed prose-p:my-1.5 prose-li:text-slate-700 dark:prose-li:text-slate-200 prose-li:my-1 prose-strong:text-slate-900 dark:prose-strong:text-white prose-ul:my-1.5 prose-blockquote:border-l-blue-500 prose-blockquote:bg-blue-500/5 prose-blockquote:py-1 prose-blockquote:px-3 prose-blockquote:rounded-r-xl">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {sec.body}
                </ReactMarkdown>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
