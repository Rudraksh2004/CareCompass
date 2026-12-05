"use client";

import { useEffect, useState, useRef, Suspense, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import {
  getEmergencyProfile,
  saveEmergencyProfile,
} from "@/services/emergencyService";
import { getUserProfile } from "@/services/userService";
import QRCode from "react-qr-code";
import * as htmlToImage from "html-to-image";
import {
  ShieldAlert,
  Droplet,
  User,
  Phone,
  Pill,
  Activity,
  Download,
  Save,
  AlertCircle,
  Stethoscope,
  Heart,
  ExternalLink,
  Info,
  ShieldCheck,
  CheckCircle2,
  Copy,
  Check,
  QrCode,
} from "lucide-react";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function EmergencyPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center p-20 text-sm font-semibold text-rose-500 animate-pulse">
          Loading Emergency Medical ID...
        </div>
      }
    >
      <EmergencyContent />
    </Suspense>
  );
}

function EmergencyContent() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [allergies, setAllergies] = useState("");
  const [conditions, setConditions] = useState("");
  const [medications, setMedications] = useState("");
  const [contact, setContact] = useState("");
  const [photoURL, setPhotoURL] = useState("");

  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showQR, setShowQR] = useState(true);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (!user) return;
      const data = await getEmergencyProfile(user.uid);
      if (!cancelled && data) {
        setName(data.name || "");
        setBloodGroup(data.bloodGroup || "");
        setAllergies(data.allergies || "");
        setConditions(data.conditions || "");
        setMedications(data.medications || "");
        setContact(data.contact || "");
      }

      const profile = (await getUserProfile(user.uid)) as {
        photoURL?: string;
      } | null;
      if (!cancelled && profile?.photoURL) {
        setPhotoURL(profile.photoURL);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    try {
      await saveEmergencyProfile(user.uid, {
        name: name.trim(),
        bloodGroup,
        allergies: allergies.trim(),
        conditions: conditions.trim(),
        medications: medications.trim(),
        contact: contact.trim(),
      });
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 3000);
    } finally {
      setSaving(false);
    }
  };

  const downloadEmergencyCard = async () => {
    if (!cardRef.current) return;
    try {
      const dataUrl = await htmlToImage.toPng(cardRef.current, {
        cacheBust: true,
        backgroundColor: "transparent",
        pixelRatio: 4,
        style: {
          borderRadius: "1.5rem",
        },
      });
      const link = document.createElement("a");
      link.download = "CareCompass_Emergency_ID.png";
      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error("Download failed:", error);
    }
  };

  const currentUrl =
    typeof window !== "undefined" && user?.uid
      ? `${window.location.origin}/emergency/${user.uid}`
      : "";

  const copyPublicLink = () => {
    if (!currentUrl) return;
    navigator.clipboard.writeText(currentUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const completedFields = [
    name,
    bloodGroup,
    allergies,
    conditions,
    medications,
    contact,
  ].filter((v) => v.trim().length > 0).length;
  const completenessPct = Math.round((completedFields / 6) * 100);

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-10 sm:pb-16 animate-in fade-in duration-700">
      {/* ─── LIQUID-GLASS EMERGENCY HEADER ─── */}
      <div className="glass-refraction relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 p-4 sm:p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)]">
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-rose-500/60 to-transparent" />
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-rose-500/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-500/[0.09] blur-3xl" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 sm:gap-6">
          <div className="flex items-start sm:items-center gap-3 sm:gap-4">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-gradient-to-br from-rose-600 via-red-600 to-orange-500 p-[1.5px] shadow-lg shadow-rose-500/25 shrink-0">
              <div className="w-full h-full rounded-[10.5px] sm:rounded-[14.5px] bg-white dark:bg-[#0b1329] flex items-center justify-center">
                <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 text-rose-600 dark:text-rose-400" />
              </div>
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-rose-600 to-amber-600 dark:from-white dark:via-rose-300 dark:to-amber-300 bg-clip-text text-transparent">
                  Emergency Medical ID
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                  Responder Ready
                </span>
              </div>
              <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium mt-1 max-w-2xl">
                Keep your blood type, allergies, medications, and emergency contact ready for instant QR retrieval.
              </p>
            </div>
          </div>

          {/* Profile Readiness Meter */}
          <div className="flex items-center gap-3 sm:gap-4 px-3.5 py-2.5 sm:px-5 sm:py-3.5 rounded-xl sm:rounded-2xl bg-white/85 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] backdrop-blur-xl shadow-sm shrink-0">
            <div className="space-y-1.5 min-w-[160px]">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                <span className="text-slate-500 dark:text-slate-400">
                  ID Readiness
                </span>
                <span className="text-rose-600 dark:text-rose-400">
                  {completenessPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 transition-all duration-700"
                  style={{ width: `${completenessPct}%` }}
                />
              </div>
            </div>
            <div className="pl-4 border-l border-slate-200/80 dark:border-white/[0.08] text-center">
              <p className="text-lg font-extrabold text-slate-900 dark:text-white leading-none">
                {completedFields}/6
              </p>
              <p className="text-[10px] font-semibold text-slate-400 mt-0.5">
                Fields
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ─── MAIN WORKSPACE: FORM + LIVE CARD PREVIEW ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: MEDICAL DETAILS FORM */}
        <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
          <div className="glass-refraction relative overflow-hidden rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.65)] space-y-6">
            <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-rose-500/45 to-transparent" />

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Medical &amp; Contact Details
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Changes preview live on your Emergency ID card
                  </p>
                </div>
              </div>

              {savedToast && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/25 text-xs font-bold text-emerald-600 dark:text-emerald-400 animate-in fade-in zoom-in-95">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormInput
                label="Full Name"
                value={name}
                setValue={setName}
                icon={<User className="w-4 h-4 text-blue-500" />}
                placeholder="e.g. Aarav Sharma"
              />

              {/* Blood Group */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5 text-rose-500" />
                  Blood Group
                </label>
                <div className="relative">
                  <Droplet className="w-4 h-4 text-rose-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={bloodGroup}
                    onChange={(e) => setBloodGroup(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-semibold bg-white/90 dark:bg-[#0b1329] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/15 transition-all cursor-pointer"
                  >
                    <option value="">Select blood group...</option>
                    {BLOOD_GROUPS.map((bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <FormInput
                label="Allergies"
                value={allergies}
                setValue={setAllergies}
                icon={<AlertCircle className="w-4 h-4 text-amber-500" />}
                placeholder="e.g. Penicillin, Peanuts, None"
              />

              <FormInput
                label="Medical Conditions"
                value={conditions}
                setValue={setConditions}
                icon={<Stethoscope className="w-4 h-4 text-indigo-500" />}
                placeholder="e.g. Asthma, Diabetes"
              />

              <FormInput
                label="Current Medications"
                value={medications}
                setValue={setMedications}
                icon={<Pill className="w-4 h-4 text-purple-500" />}
                placeholder="e.g. Metformin 500mg, Inhaler"
              />

              <FormInput
                label="Emergency Contact"
                value={contact}
                setValue={setContact}
                icon={<Phone className="w-4 h-4 text-emerald-500" />}
                placeholder="e.g. +91 98765 43210"
              />
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-orange-500 hover:opacity-95 text-white font-bold text-sm shadow-lg shadow-rose-600/25 hover:shadow-rose-600/40 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? "Saving Emergency ID..." : "Save Emergency ID"}</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-start gap-3">
            <Info className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs font-medium text-amber-800 dark:text-amber-200/90 leading-relaxed">
              First responders can scan the QR code on your card to view your critical medical profile and call your emergency contact immediately.
            </p>
          </div>
        </div>

        {/* RIGHT: LIVE TITANIUM EMERGENCY CARD PREVIEW */}
        <div className="lg:col-span-5 order-1 lg:order-2 space-y-4 lg:sticky lg:top-28">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live Card Preview
            </h3>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-3 h-3" />
              Verified Format
            </span>
          </div>

          {/* ─── TITANIUM EMERGENCY CARD ─── */}
          <div
            ref={cardRef}
            className="relative w-full aspect-[1.58/1] min-h-[260px] rounded-3xl overflow-hidden bg-gradient-to-br from-[#090d1a] via-[#13182b] to-[#1e0b14] border border-white/15 shadow-[0_24px_60px_-10px_rgba(0,0,0,0.65)] flex flex-col justify-between group/card"
          >
            {/* Ambient Crimson & Blue Glows */}
            <div className="pointer-events-none absolute -top-20 -right-20 w-56 h-56 rounded-full bg-rose-500/25 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 w-56 h-56 rounded-full bg-blue-500/15 blur-3xl" />
            <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-rose-400/60 to-transparent" />

            {/* Card Header */}
            <div className="relative z-10 px-5 sm:px-6 py-3.5 border-b border-white/[0.08] bg-white/[0.03] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-rose-500 to-red-600 flex items-center justify-center shadow-md shadow-rose-600/30">
                  <Heart className="w-3.5 h-3.5 text-white fill-white" />
                </div>
                <div>
                  <p className="text-[10px] font-extrabold tracking-widest uppercase text-white leading-none">
                    Emergency Medical ID
                  </p>
                  <p className="text-[9px] font-medium text-slate-400 mt-0.5 leading-none">
                    CareCompass Health Registry
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[9px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                Active
              </span>
            </div>

            {/* Card Body */}
            <div className="relative z-10 px-5 sm:px-6 py-4 flex-1 flex flex-col justify-between gap-3">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  {photoURL ? (
                    <img
                      src={photoURL}
                      alt="Holder avatar"
                      className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl object-cover border border-white/20 shadow-lg shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/[0.08] border border-white/15 flex items-center justify-center text-lg font-extrabold text-white/80 shrink-0 uppercase">
                      {name?.charAt(0) || "U"}
                    </div>
                  )}

                  <div className="min-w-0 flex-1 space-y-2">
                    <div>
                      <p className="text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                        Card Holder
                      </p>
                      <h3 className="text-base sm:text-xl font-extrabold text-white truncate leading-tight">
                        {name || "Your Full Name"}
                      </h3>
                    </div>

                    <div className="flex items-center gap-4">
                      <div>
                        <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                          Blood Type
                        </p>
                        <div className="inline-flex items-center gap-1 mt-0.5 px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-500/30">
                          <Droplet className="w-3 h-3 text-rose-400 fill-rose-400" />
                          <span className="text-xs sm:text-sm font-extrabold text-rose-300 leading-none">
                            {bloodGroup || "--"}
                          </span>
                        </div>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[8px] font-semibold uppercase tracking-wider text-slate-400">
                          Emergency Contact
                        </p>
                        <p className="text-[11px] sm:text-xs font-bold text-slate-200 truncate mt-0.5">
                          {contact || "Not set"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {showQR && currentUrl && (
                  <div className="shrink-0 p-1.5 bg-white rounded-xl shadow-lg border border-white/20">
                    <QRCode
                      value={currentUrl}
                      size={56}
                      level="M"
                      viewBox="0 0 256 256"
                    />
                  </div>
                )}
              </div>

              {/* Bottom 3-Column Medical Summary */}
              <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-white/[0.08]">
                <div className="min-w-0">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-amber-400/90">
                    Allergies
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-slate-200 truncate mt-0.5">
                    {allergies || "None listed"}
                  </p>
                </div>
                <div className="min-w-0 border-x border-white/[0.08] px-2.5">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-blue-400/90">
                    Conditions
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-slate-200 truncate mt-0.5">
                    {conditions || "None listed"}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] font-bold uppercase tracking-wider text-emerald-400/90">
                    Medications
                  </p>
                  <p className="text-[10px] sm:text-[11px] font-semibold text-slate-200 truncate mt-0.5">
                    {medications || "None listed"}
                  </p>
                </div>
              </div>
            </div>

            {/* Card Footer */}
            <div className="relative z-10 px-5 sm:px-6 py-2.5 bg-white/[0.03] border-t border-white/[0.06] flex items-center justify-between text-[9px] text-slate-400">
              <span className="font-mono uppercase tracking-wider">
                ID: {user?.uid ? user.uid.slice(0, 10) : "----------"}
              </span>
              <span className="font-semibold text-slate-300">
                Scan QR for Responder View
              </span>
            </div>
          </div>

          {/* ─── CARD CONTROLS ─── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={downloadEmergencyCard}
              className="py-3.5 px-5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-950 font-bold text-xs shadow-lg hover:opacity-90 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download Card PNG</span>
            </button>

            <div className="px-4 py-3 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  QR Code
                </span>
              </div>
              <button
                onClick={() => setShowQR((prev) => !prev)}
                aria-label="Toggle QR code"
                className={`relative w-11 h-6 rounded-full transition-colors duration-300 cursor-pointer ${
                  showQR ? "bg-rose-600" : "bg-slate-300 dark:bg-slate-700"
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform duration-300 ${
                    showQR ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Public Link Actions */}
          <div className="flex items-center gap-2.5">
            <a
              href={currentUrl || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 px-4 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] hover:border-blue-500/40 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-2 transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
              <span>Open Public Responder View</span>
            </a>

            <button
              onClick={copyPublicLink}
              title="Copy public emergency link"
              className="py-3 px-4 rounded-2xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] hover:border-emerald-500/40 text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="text-emerald-600 dark:text-emerald-400">
                    Copied
                  </span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface FormInputProps {
  label: string;
  value: string;
  setValue: (val: string) => void;
  icon: ReactNode;
  placeholder: string;
}

function FormInput({
  label,
  value,
  setValue,
  icon,
  placeholder,
}: FormInputProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div className="relative">
        <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
          {icon}
        </div>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-10 pr-4 py-3 rounded-xl text-sm font-medium bg-white/90 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-rose-500/50 focus:ring-2 focus:ring-rose-500/15 transition-all"
        />
      </div>
    </div>
  );
}
