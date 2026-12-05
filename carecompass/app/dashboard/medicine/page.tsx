"use client";

import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/authFetch";
import Tesseract from "tesseract.js";
import { extractTextFromPDF } from "@/utils/pdfExtractor";
import { exportMedicalPDF } from "@/utils/pdfExporter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  saveMedicineHistory,
  getMedicineHistory,
} from "@/services/medicineService";
import {
  Pill,
  UploadCloud,
  FileText,
  AlertCircle,
  CheckCircle2,
  History,
  Info,
  Stethoscope,
  Sparkles,
  Copy,
  Check,
  X,
  Loader2,
  Download,
  ArrowUpRight,
  FileCheck2,
} from "lucide-react";

interface MedicineHistory {
  id: string;
  medicineName: string;
  description: string;
}

const QUICK_MEDICINES = [
  "Amoxicillin 500mg",
  "Metformin",
  "Atorvastatin",
  "Paracetamol",
  "Omeprazole",
];

export default function MedicinePage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
          <div className="w-10 h-10 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
            <Loader2 className="w-5 h-5 text-violet-500 animate-spin" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Syncing Pharmacology Workspace...
          </p>
        </div>
      }
    >
      <MedicineContent />
    </Suspense>
  );
}

function MedicineContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const autoMedicine = searchParams.get("name");

  const [medicineText, setMedicineText] = useState("");
  const [activeMedicineName, setActiveMedicineName] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [history, setHistory] = useState<MedicineHistory[]>([]);
  const [copied, setCopied] = useState(false);

  const hasAutoDescribed = useRef(false);
  const isGeneratingRef = useRef(false);

  const loadHistory = async () => {
    if (!user) return;
    try {
      const data = await getMedicineHistory(user.uid);
      setHistory(data as MedicineHistory[]);
    } catch (err) {
      console.error("Failed to load medicine history:", err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [user]);

  useEffect(() => {
    if (autoMedicine && !hasAutoDescribed.current) {
      hasAutoDescribed.current = true;
      setMedicineText(autoMedicine);
      describeMedicine(autoMedicine);
    }
  }, [autoMedicine]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileLoading(true);
    setFileError(null);
    setUploadedFileName(file.name);

    try {
      if (file.type === "application/pdf") {
        const pdfResult = await extractTextFromPDF(file);
        if (pdfResult.text.trim().length < 20) {
          const { data } = await Tesseract.recognize(file, "eng");
          setMedicineText(data.text);
        } else {
          setMedicineText(pdfResult.text);
        }
      } else {
        const { data } = await Tesseract.recognize(file, "eng");
        setMedicineText(data.text);
      }
    } catch (error) {
      console.error(error);
      setFileError("Could not extract text from this file. Try typing the medicine name directly.");
    }

    setFileLoading(false);
  };

  const describeMedicine = async (text?: string) => {
    if (isGeneratingRef.current) return;

    const finalText = (text ?? medicineText).trim();
    if (!finalText) return;

    isGeneratingRef.current = true;
    setLoading(true);
    setActiveMedicineName(finalText);
    setResult("");

    try {
      const res = await authFetch("/api/ai/medicine-describer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ medicineText: finalText }),
      });

      const data = await res.json();
      const description = data.description || "No description generated.";

      setResult(description);

      if (user) {
        await saveMedicineHistory(user.uid, finalText, description);
        await loadHistory();
      }
    } catch (error) {
      console.error(error);
      setResult("Failed to analyze medicine. Please try again.");
    } finally {
      setLoading(false);
      isGeneratingRef.current = false;
    }
  };

  const handleCopy = async () => {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API fallback ignored
    }
  };

  const clearInput = () => {
    setMedicineText("");
    setUploadedFileName(null);
    setFileError(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-12 sm:pb-20">
      {/* ─── Hero Header ─── */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-4 sm:p-6 md:p-9 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-violet-500/15 via-purple-500/10 to-blue-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-blue-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
              <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-pulse" />
              Pharmacology &amp; OCR Lookup
            </div>

            <div className="flex items-center gap-3 sm:gap-3.5">
              <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-violet-500/10 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400 ring-1 ring-inset ring-black/5 dark:ring-white/10 shrink-0">
                <Pill className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={2.2} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                  Medicine Describer
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                  Look up any medication or scan a label to view uses, mechanism, side effects, and precautions.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] flex items-center gap-2.5 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-600 dark:text-violet-400">
                <History className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div>
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Saved Lookups
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {history.length} {history.length === 1 ? "Medicine" : "Medicines"}
                </div>
              </div>
            </div>

            <button
              onClick={() =>
                exportMedicalPDF(
                  `Medicine Profile (${activeMedicineName || medicineText})`,
                  activeMedicineName || medicineText,
                  result
                )
              }
              disabled={!result}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Export PDF
            </button>
          </div>
        </div>
      </section>

      {/* ─── Main Workspace ─── */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Intake */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-6 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.05)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)] space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-violet-500/10 dark:bg-violet-500/15 text-violet-600 dark:text-violet-400">
                  <Pill className="w-4 h-4" strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Medicine Lookup</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Enter a name or scan a medicine label
                  </p>
                </div>
              </div>
              {medicineText && (
                <button
                  onClick={clearInput}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 px-2.5 py-1 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>

            {/* Quick-select Chips */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Common Lookups
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_MEDICINES.map((med) => (
                  <button
                    key={med}
                    type="button"
                    onClick={() => setMedicineText(med)}
                    className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                      medicineText === med
                        ? "bg-violet-600 text-white border-transparent shadow-sm"
                        : "bg-slate-50/90 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:border-violet-400/50"
                    }`}
                  >
                    {med}
                  </button>
                ))}
              </div>
            </div>

            {/* File Dropzone */}
            <div className="space-y-2">
              <div className="relative group/upload border-2 border-dashed border-violet-500/25 dark:border-white/10 rounded-2xl p-5 text-center hover:bg-violet-500/[0.04] dark:hover:bg-white/[0.03] hover:border-violet-500/50 transition-all cursor-pointer">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover/upload:scale-105 transition-transform">
                    {fileLoading ? (
                      <Loader2 className="w-5 h-5 animate-spin" />
                    ) : uploadedFileName ? (
                      <FileCheck2 className="w-5 h-5" />
                    ) : (
                      <UploadCloud className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                      {fileLoading
                        ? "Extracting medicine text..."
                        : uploadedFileName
                        ? uploadedFileName
                        : "Scan packaging or prescription"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Supports PDF, PNG, JPG · Built-in OCR
                    </p>
                  </div>
                </div>
              </div>

              {fileError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{fileError}</span>
                </div>
              )}
            </div>

            {/* Textarea Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Medicine Name or Label Text
                </label>
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {medicineText.length.toLocaleString()} chars
                </span>
              </div>
              <textarea
                rows={5}
                className="w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 rounded-2xl font-medium text-xs md:text-[13px] text-slate-900 dark:text-slate-100 outline-none focus:ring-4 focus:ring-violet-500/15 focus:border-violet-500/40 transition-all leading-relaxed resize-y"
                placeholder="e.g., Amoxicillin 500mg, Atorvastatin 20mg..."
                value={medicineText}
                onChange={(e) => setMedicineText(e.target.value)}
              />
            </div>

            <button
              onClick={() => describeMedicine()}
              disabled={loading || fileLoading || !medicineText.trim()}
              className="w-full bg-gradient-to-r from-violet-600 to-blue-600 hover:from-violet-500 hover:to-blue-500 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-violet-500/25 transition-all flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Profile...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Describe Medicine
                </>
              )}
            </button>

            <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Covers therapeutic uses, how the medication works, common side effects, key interactions, and safety notes.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: AI Pharmacological Profile */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-10 md:p-16 flex flex-col items-center justify-center text-center min-h-[480px] space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center text-violet-500">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Synthesizing Pharmacological Profile
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  Analyzing active ingredients, therapeutic class, side effects, and precautions...
                </p>
              </div>
            </div>
          ) : !result ? (
            <div className="rounded-3xl border border-dashed border-slate-200 dark:border-white/10 bg-white/50 dark:bg-[#0b1120]/40 backdrop-blur-xl p-8 md:p-14 flex flex-col items-center justify-center text-center min-h-[480px] space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Stethoscope className="w-8 h-8" strokeWidth={1.8} />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Ready to Describe Your Medication
                </h3>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Type a medicine name, pick a common lookup, or scan a label on the left to generate a structured clinical profile.
                </p>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 w-full max-w-lg pt-2 text-left">
                {[
                  { step: "01", title: "Enter or Scan", desc: "Name, label, or PDF scan" },
                  { step: "02", title: "Clinical Profile", desc: "Uses, risks & interactions" },
                  { step: "03", title: "Save & Export", desc: "Auto-saved to your ledger" },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="p-3.5 rounded-2xl bg-white/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]"
                  >
                    <span className="text-[10px] font-extrabold text-violet-600 dark:text-violet-400">
                      STEP {item.step}
                    </span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{item.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200/80 dark:border-violet-500/20 bg-white/80 dark:bg-[#0b1120]/80 backdrop-blur-2xl p-6 md:p-8 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] space-y-6 animate-in fade-in duration-300">
              {/* Result Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70 dark:border-white/[0.08]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                      {activeMedicineName || medicineText}
                    </h2>
                    <p className="text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                      AI Pharmacological Profile
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    onClick={() =>
                      exportMedicalPDF(
                        `Medicine Profile (${activeMedicineName || medicineText})`,
                        activeMedicineName || medicineText,
                        result
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 transition-opacity cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </button>
                </div>
              </div>

              {/* Advisory Banner */}
              <div className="p-4 rounded-2xl bg-amber-500/[0.07] border border-amber-500/20 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  <span className="font-bold text-amber-600 dark:text-amber-400 mr-1.5">Safety Notice:</span>
                  This profile is for educational purposes only. Never start, stop, or adjust medication without consulting a licensed healthcare professional.
                </p>
              </div>

              {/* Markdown Content */}
              <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-strong:text-violet-700 dark:prose-strong:text-violet-400 prose-li:text-slate-700 dark:prose-li:text-slate-300 leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Pharmacological Ledger (History) ─── */}
      {history.length > 0 && (
        <section className="pt-6 border-t border-slate-200/70 dark:border-white/[0.06] space-y-5">
          <div className="flex items-center gap-2.5">
            <History className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Recent Medicine Lookups
            </h2>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
              {history.length}
            </span>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {history.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/70 dark:bg-[#0b1120]/70 hover:border-violet-400/40 dark:hover:border-violet-500/30 backdrop-blur-xl p-6 flex flex-col justify-between shadow-sm transition-all"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-violet-500/10 text-violet-600 dark:text-violet-400 shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                      {item.medicineName}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {item.description.replace(/[*#]/g, "")}
                  </p>
                </div>

                <div className="pt-5 mt-4 border-t border-slate-200/60 dark:border-white/[0.05]">
                  <button
                    onClick={() => {
                      setMedicineText(item.medicineName);
                      setActiveMedicineName(item.medicineName);
                      setResult(item.description);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="w-full py-2.5 px-3 rounded-xl bg-violet-500/10 hover:bg-violet-500/15 text-violet-700 dark:text-violet-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    Open Profile <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
