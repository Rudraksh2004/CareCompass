"use client";

import { useState, useEffect, Suspense } from "react";
import Tesseract from "tesseract.js";
import { extractTextFromPDF } from "@/utils/pdfExtractor";
import { useAuth } from "@/context/AuthContext";
import { authFetch } from "@/lib/authFetch";
import { saveHistory, getHistory } from "@/services/historyService";
import { exportMedicalPDF } from "@/utils/pdfExporter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { doc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  FileSearch,
  UploadCloud,
  BrainCircuit,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock,
  Maximize2,
  Minimize2,
  Download,
  Stethoscope,
  History,
  Info,
  Sparkles,
  Copy,
  Check,
  X,
  Loader2,
  ArrowUpRight,
  FileCheck2,
  FileText,
  Pill,
} from "lucide-react";

export default function PrescriptionPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
            <Loader2 className="w-5 h-5 text-indigo-500 animate-spin" />
          </div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400">
            Syncing Prescription Workspace...
          </p>
        </div>
      }
    >
      <PrescriptionContent />
    </Suspense>
  );
}

function PrescriptionContent() {
  const { user } = useAuth();

  const [prescriptionText, setPrescriptionText] = useState("");
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (user) {
      getHistory(user.uid, "prescriptions").then(setHistory);
    }
  }, [user]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileLoading(true);
    setFileError(null);
    setUploadedFileName(file.name);

    try {
      if (file.type === "application/pdf") {
        const pdfResult = await extractTextFromPDF(file);
        if (pdfResult.text.trim().length < 30) {
          const { data } = await Tesseract.recognize(file, "eng");
          setPrescriptionText(data.text);
        } else {
          setPrescriptionText(pdfResult.text);
        }
      } else {
        const { data } = await Tesseract.recognize(file, "eng");
        setPrescriptionText(data.text);
      }
    } catch (error) {
      console.error(error);
      setFileError("Could not extract text from this scan. Try pasting the prescription text directly.");
    }
    setFileLoading(false);
  };

  const simplifyPrescription = async () => {
    if (!prescriptionText.trim() || loading) return;
    setLoading(true);
    setResult("");
    try {
      const res = await authFetch("/api/ai/simplify-prescription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prescriptionText }),
      });
      const data = await res.json();
      const simplified = data.simplified || "No response generated.";
      setResult(simplified);
      if (user) {
        await saveHistory(user.uid, "prescriptions", { originalText: prescriptionText, aiResponse: simplified });
        const updated = await getHistory(user.uid, "prescriptions");
        setHistory(updated);
      }
    } catch (error) {
      console.error(error);
      setResult("Failed to simplify the prescription. Please try again.");
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!user || deletingId) return;
    setDeletingId(id);
    try {
      await deleteDoc(doc(db, "users", user.uid, "prescriptions", id));
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (expandedId === id) setExpandedId(null);
    } catch (error) {
      console.error("Delete failed:", error);
    }
    setDeletingId(null);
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
    setPrescriptionText("");
    setUploadedFileName(null);
    setFileError(null);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-12 sm:pb-20">
      {/* ─── Hero Header ─── */}
      <section className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-4 sm:p-6 md:p-9 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)]">
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-purple-500/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="inline-flex items-center gap-2 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
              OCR &amp; Dosage Translation
            </div>

            <div className="flex items-center gap-3 sm:gap-3.5">
              <div className="p-2.5 sm:p-3 rounded-xl sm:rounded-2xl bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 ring-1 ring-inset ring-black/5 dark:ring-white/10 shrink-0">
                <FileSearch className="w-5 h-5 sm:w-7 sm:h-7" strokeWidth={2.2} />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                  Simplify Prescription
                </h1>
                <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-slate-400 font-medium mt-0.5">
                  Decode medical abbreviations, dosing schedules, and precautions into clear patient instructions.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <div className="px-3 py-2 sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-slate-100/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] flex items-center gap-2.5 sm:gap-3">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg sm:rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Pill className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
              <div>
                <div className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Saved Records
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  {history.length} {history.length === 1 ? "Prescription" : "Prescriptions"}
                </div>
              </div>
            </div>

            <button
              onClick={() => exportMedicalPDF("Simplified Prescription", prescriptionText, result)}
              disabled={!result}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[11px] sm:text-xs font-bold uppercase tracking-wider shadow-md hover:opacity-90 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              Export PDF
            </button>
          </div>
        </div>
      </section>

      {/* ─── Main Workspace ─── */}
      <div className="grid lg:grid-cols-12 gap-4 sm:gap-6 items-start">
        {/* Left Column: Intake */}
        <div className="lg:col-span-5 space-y-4 sm:space-y-6">
          <div className="rounded-2xl sm:rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-4 sm:p-6 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.05)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.45)] space-y-4 sm:space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400">
                  <UploadCloud className="w-4 h-4" strokeWidth={2.5} />
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">Prescription Intake</h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Upload a scan or paste instructions below
                  </p>
                </div>
              </div>
              {prescriptionText && (
                <button
                  onClick={clearInput}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-500 dark:text-slate-400 dark:hover:text-rose-400 px-2.5 py-1 rounded-lg hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              )}
            </div>

            {/* File Dropzone */}
            <div className="space-y-2">
              <div className="relative group/upload border-2 border-dashed border-indigo-500/25 dark:border-white/10 rounded-2xl p-6 text-center hover:bg-indigo-500/[0.04] dark:hover:bg-white/[0.03] hover:border-indigo-500/50 transition-all cursor-pointer">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileUpload}
                  className="absolute inset-0 opacity-0 cursor-pointer z-20"
                />
                <div className="relative z-10 flex flex-col items-center gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center group-hover/upload:scale-105 transition-transform">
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
                        ? "Scanning prescription document..."
                        : uploadedFileName
                        ? uploadedFileName
                        : "Click or drag to upload prescription"}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      Supports scanned PDFs, PNG, JPG · Built-in OCR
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

            {/* Textarea Payload */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Prescription Text
                </label>
                <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {prescriptionText.length.toLocaleString()} chars
                </span>
              </div>
              <textarea
                rows={8}
                className="w-full bg-slate-50/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 p-4 rounded-2xl font-medium text-xs md:text-[13px] text-slate-900 dark:text-slate-100 outline-none focus:ring-4 focus:ring-indigo-500/15 focus:border-indigo-500/40 transition-all leading-relaxed resize-y"
                placeholder="Extracted text will appear here, or paste your prescription instructions (e.g., Amoxicillin 500mg TID x 7d)..."
                value={prescriptionText}
                onChange={(e) => setPrescriptionText(e.target.value)}
              />
            </div>

            <button
              onClick={simplifyPrescription}
              disabled={loading || fileLoading || !prescriptionText.trim()}
              className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-indigo-500/25 transition-all flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Decoding Prescription...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Simplify Prescription
                </>
              )}
            </button>

            <div className="p-3.5 rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/60 dark:border-white/[0.06] flex items-start gap-2.5">
              <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                Translates Latin abbreviations (e.g., BID, TID, PRN, PO), clarifies food timing, and highlights key precautions.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: AI Output */}
        <div className="lg:col-span-7">
          {loading ? (
            <div className="rounded-3xl border border-slate-200/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#0b1120]/75 backdrop-blur-2xl p-10 md:p-16 flex flex-col items-center justify-center text-center min-h-[480px] space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500">
                <Loader2 className="w-7 h-7 animate-spin" />
              </div>
              <div className="space-y-1.5">
                <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                  Translating Regimen Instructions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  Expanding medical shorthand, organizing dosing schedules, and summarizing precautions...
                </p>
              </div>
            </div>
          ) : !result ? (
            <div className="rounded-3xl border border-dashed border-slate-200 dark:border-white/10 bg-white/50 dark:bg-[#0b1120]/40 backdrop-blur-xl p-8 md:p-14 flex flex-col items-center justify-center text-center min-h-[480px] space-y-6">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                <Stethoscope className="w-8 h-8" strokeWidth={1.8} />
              </div>
              <div className="space-y-2 max-w-md">
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Ready to Simplify Your Prescription
                </h3>
                <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Upload a prescription photo/PDF or paste the text on the left to get clear, step-by-step medication guidance.
                </p>
              </div>
              <div className="grid sm:grid-cols-3 gap-3 w-full max-w-lg pt-2 text-left">
                {[
                  { step: "01", title: "Scan or Paste", desc: "Upload PDF, image, or text" },
                  { step: "02", title: "Decode Schedule", desc: "Clear dosage & meal timing" },
                  { step: "03", title: "Save & Export", desc: "Keep a clean PDF copy" },
                ].map((item) => (
                  <div
                    key={item.step}
                    className="p-3.5 rounded-2xl bg-white/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06]"
                  >
                    <span className="text-[10px] font-extrabold text-indigo-600 dark:text-indigo-400">
                      STEP {item.step}
                    </span>
                    <div className="text-xs font-bold text-slate-900 dark:text-white mt-0.5">{item.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-slate-200/80 dark:border-indigo-500/20 bg-white/80 dark:bg-[#0b1120]/80 backdrop-blur-2xl p-6 md:p-8 shadow-[0_20px_50px_-15px_rgba(15,23,42,0.06)] dark:shadow-[0_20px_50px_-15px_rgba(0,0,0,0.5)] space-y-6 animate-in fade-in duration-300">
              {/* Result Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200/70 dark:border-white/[0.08]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      Simplified Prescription
                    </h2>
                    <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      Patient-friendly instructions ready
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/[0.06] hover:bg-slate-200/80 dark:hover:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold transition-colors cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    {copied ? "Copied" : "Copy"}
                  </button>
                  <button
                    onClick={() => exportMedicalPDF("Simplified Prescription", prescriptionText, result)}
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
                  <span className="font-bold text-amber-600 dark:text-amber-400 mr-1.5">Clinical Disclaimer:</span>
                  This summary is for informational support only. Always confirm exact dosages and instructions with your prescribing doctor or pharmacist.
                </p>
              </div>

              {/* Markdown Content */}
              <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none prose-headings:font-extrabold prose-headings:tracking-tight prose-headings:text-slate-900 dark:prose-headings:text-white prose-p:text-slate-700 dark:prose-p:text-slate-300 prose-strong:text-indigo-700 dark:prose-strong:text-indigo-400 prose-li:text-slate-700 dark:prose-li:text-slate-300 leading-relaxed">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{result}</ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── Saved Prescriptions Archive ─── */}
      {history.length > 0 && (
        <section className="pt-6 border-t border-slate-200/70 dark:border-white/[0.06] space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <History className="w-5 h-5 text-slate-500 dark:text-slate-400" />
              <h2 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Prescription Archive
              </h2>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-white/[0.06] text-slate-600 dark:text-slate-300">
                {history.length}
              </span>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {history.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <div
                  key={item.id}
                  className={`rounded-3xl border transition-all duration-300 p-6 flex flex-col justify-between ${
                    isExpanded
                      ? "md:col-span-2 lg:col-span-3 bg-white/85 dark:bg-[#0b1120]/85 border-indigo-500/30 shadow-xl"
                      : "bg-white/70 dark:bg-[#0b1120]/70 border-slate-200/80 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-white/15 shadow-sm"
                  } backdrop-blur-xl`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {item.createdAt?.toDate?.().toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        }) || "Saved Record"}
                      </span>

                      <button
                        onClick={() => handleDelete(item.id)}
                        disabled={deletingId === item.id}
                        title="Delete prescription"
                        aria-label="Delete prescription"
                        className="p-2 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition-colors cursor-pointer disabled:opacity-40"
                      >
                        {deletingId === item.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                          <FileText className="w-4 h-4" />
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                          Original Prescription
                        </h4>
                      </div>
                      <p
                        className={`text-xs text-slate-600 dark:text-slate-400 leading-relaxed ${
                          isExpanded ? "whitespace-pre-wrap bg-slate-50/80 dark:bg-white/[0.03] p-4 rounded-2xl border border-slate-200/60 dark:border-white/[0.05]" : "line-clamp-3"
                        }`}
                      >
                        {item.originalText}
                      </p>
                    </div>

                    {isExpanded && (
                      <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.06] space-y-3 animate-in fade-in duration-200">
                        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                          <BrainCircuit className="w-4 h-4" />
                          Simplified Instructions
                        </div>
                        <div className="prose prose-sm dark:prose-invert max-w-none text-slate-700 dark:text-slate-300 leading-relaxed">
                          <ReactMarkdown remarkPlugins={[remarkGfm]}>{item.aiResponse}</ReactMarkdown>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 pt-5 mt-4 border-t border-slate-200/60 dark:border-white/[0.05]">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : item.id)}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-indigo-500/10 hover:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      {isExpanded ? (
                        <>
                          <Minimize2 className="w-3.5 h-3.5" /> Collapse
                        </>
                      ) : (
                        <>
                          <Maximize2 className="w-3.5 h-3.5" /> View Full
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        setPrescriptionText(item.originalText);
                        setResult(item.aiResponse);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      title="Load into workspace"
                      className="py-2.5 px-3.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs inline-flex items-center gap-1 hover:opacity-90 transition-opacity cursor-pointer"
                    >
                      Open <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
