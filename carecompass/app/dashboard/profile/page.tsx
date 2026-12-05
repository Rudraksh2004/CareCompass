"use client";

import { useEffect, useState, useRef, type ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";
import { getUserProfile, updateUserProfile } from "@/services/userService";
import { logout } from "@/services/authService";
import { useRouter } from "next/navigation";
import {
  User,
  Calendar,
  Droplet,
  Weight,
  Ruler,
  Activity,
  Target,
  ShieldCheck,
  Save,
  Zap,
  Sparkles,
  LogOut,
  Camera,
  CheckCircle2,
  AlertCircle,
  Mail,
} from "lucide-react";

interface UserProfileData {
  name?: string;
  age?: number | string;
  bloodGroup?: string;
  gender?: string;
  height?: number | string;
  weight?: number | string;
  activityLevel?: string;
  healthGoal?: string;
  photoURL?: string;
}

interface InputProps {
  label: string;
  value: string;
  setValue: (val: string) => void;
  icon: ReactNode;
  placeholder: string;
  type?: string;
}

function ProfileInput({
  label,
  value,
  setValue,
  icon,
  placeholder,
  type = "text",
}: InputProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
        {icon}
        <span>{label}</span>
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className="w-full px-4 py-3 rounded-xl text-sm font-medium bg-white/90 dark:bg-white/[0.04] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all"
      />
    </div>
  );
}

export default function ProfilePage() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Profile States
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [gender, setGender] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [activityLevel, setActivityLevel] = useState("");
  const [healthGoal, setHealthGoal] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const loadProfile = async () => {
      if (!user?.uid) return;
      try {
        const data = (await getUserProfile(
          user.uid
        )) as UserProfileData | null;
        if (!cancelled && data) {
          setName(data.name || "");
          setAge(data.age ? String(data.age) : "");
          setBloodGroup(data.bloodGroup || "");
          setGender(data.gender || "");
          setHeight(data.height ? String(data.height) : "");
          setWeight(data.weight ? String(data.weight) : "");
          setActivityLevel(data.activityLevel || "");
          setHealthGoal(data.healthGoal || "");
          setPhotoURL(data.photoURL || "");
        }
      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [user]);

  const showBanner = (type: "success" | "error", text: string) => {
    setStatusBanner({ type, text });
    setTimeout(() => setStatusBanner(null), 3500);
  };

  const handleSave = async () => {
    if (!user?.uid) return;

    if (!name.trim()) {
      showBanner("error", "Please enter your full name before saving.");
      return;
    }

    try {
      setSaving(true);
      await updateUserProfile(user.uid, {
        name: name.trim(),
        age: Number(age) || 0,
        bloodGroup,
        gender,
        height: Number(height) || 0,
        weight: Number(weight) || 0,
        activityLevel,
        healthGoal,
      });
      showBanner("success", "Health profile saved and synced.");
    } catch (error) {
      console.error("Profile update error:", error);
      showBanner("error", "Unable to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      router.push("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user?.uid) return;

    const resizeImage = (targetFile: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("File read error"));
        reader.onload = (ev) => {
          const img = new Image();
          img.onerror = () => reject(new Error("Image load error"));
          img.onload = () => {
            try {
              const canvas = document.createElement("canvas");
              const MAX_WIDTH = 400;
              const scaleSize = MAX_WIDTH / img.width;
              canvas.width = MAX_WIDTH;
              canvas.height = img.height * scaleSize;

              const ctx = canvas.getContext("2d");
              ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL("image/webp", 0.8));
            } catch (err) {
              reject(err);
            }
          };
          img.src = ev.target?.result as string;
        };
        reader.readAsDataURL(targetFile);
      });
    };

    try {
      setUploadingPhoto(true);
      const base64 = await resizeImage(file);
      if (base64) {
        setPhotoURL(base64);
        await updateUserProfile(user.uid, { photoURL: base64 });
        showBanner("success", "Profile photo updated.");
      }
    } catch (error) {
      console.error("Photo upload error:", error);
      showBanner("error", "Failed to upload photo. Please try another image.");
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Derived BMI & Completeness
  const hNum = parseFloat(height);
  const wNum = parseFloat(weight);
  const bmi =
    hNum > 0 && wNum > 0
      ? Number((wNum / Math.pow(hNum / 100, 2)).toFixed(1))
      : null;

  const bmiCategory =
    bmi === null
      ? null
      : bmi < 18.5
      ? { label: "Underweight", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" }
      : bmi < 25
      ? { label: "Healthy Weight", color: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20" }
      : bmi < 30
      ? { label: "Overweight", color: "text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/20" }
      : { label: "Obese", color: "text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/20" };

  const filledCount = [
    name,
    age,
    bloodGroup,
    gender,
    height,
    weight,
    activityLevel,
    healthGoal,
  ].filter((v) => String(v).trim().length > 0).length;
  const completenessPct = Math.round((filledCount / 8) * 100);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto flex flex-col items-center justify-center h-[60vh] gap-4">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold uppercase tracking-widest text-slate-500 animate-pulse">
          Loading Health Profile...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-4 sm:space-y-8 pb-10 sm:pb-16 animate-in fade-in duration-700">
      {/* ─── LIQUID-GLASS PROFILE HEADER ─── */}
      <div className="glass-refraction relative overflow-hidden rounded-2xl sm:rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/70 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 p-4 sm:p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.7)]">
        <div className="pointer-events-none absolute inset-x-16 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 to-transparent" />
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-blue-500/[0.12] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/[0.1] blur-3xl" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
          <div className="space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <h1 className="text-xl sm:text-2xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-700 to-emerald-600 dark:from-white dark:via-blue-300 dark:to-emerald-400 bg-clip-text text-transparent">
                {name ? `Welcome, ${name.split(" ")[0]}` : "Health Profile"}
              </h1>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Verified Account
              </span>
            </div>

            <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-medium max-w-xl">
              Keep your personal biometrics and health goals updated for more accurate CareCompass AI insights.
            </p>

            {user?.email && (
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white/80 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/[0.08] text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Mail className="w-3.5 h-3.5 text-blue-500" />
                <span>{user.email}</span>
              </div>
            )}
          </div>

          {/* Interactive Avatar Upload */}
          <div className="relative shrink-0 self-start md:self-center group">
            <div className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-emerald-500 opacity-25 blur-lg group-hover:opacity-50 transition-opacity duration-500" />
            <div
              onClick={() => fileInputRef.current?.click()}
              className="relative w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-blue-600 via-indigo-500 to-emerald-500 p-[2px] shadow-xl cursor-pointer overflow-hidden"
            >
              <div className="w-full h-full rounded-[14px] sm:rounded-[22px] overflow-hidden bg-white dark:bg-[#0b1329] relative">
                {photoURL ? (
                  <img
                    src={photoURL}
                    alt="Profile"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-4xl font-extrabold text-blue-600 dark:text-blue-400">
                    {name ? name.charAt(0).toUpperCase() : "U"}
                  </div>
                )}

                <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white gap-1">
                  {uploadingPhoto ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Camera className="w-5 h-5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">
                        Update
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handlePhotoUpload}
              disabled={uploadingPhoto}
            />
          </div>
        </div>
      </div>

      {/* Status Toast Banner */}
      {statusBanner && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl border text-xs md:text-sm font-semibold animate-in fade-in slide-in-from-top-2 ${
            statusBanner.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-700 dark:text-emerald-300"
              : "bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300"
          }`}
        >
          {statusBanner.type === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusBanner.text}</span>
        </div>
      )}

      {/* ─── MAIN GRID ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        {/* LEFT: PERSONAL & BIOMETRIC FORM */}
        <div className="lg:col-span-8">
          <div className="glass-refraction relative overflow-hidden rounded-3xl border border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/50 dark:ring-white/[0.04] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-6 md:p-8 shadow-[0_20px_60px_-15px_rgba(15,23,42,0.1)] dark:shadow-[0_24px_70px_-15px_rgba(0,0,0,0.65)] space-y-6">
            <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/45 to-transparent" />

            <div className="flex items-center justify-between pb-5 border-b border-slate-200/70 dark:border-white/[0.07]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    Personal &amp; Biometric Details
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Used to tailor health reports and AI guidance
                  </p>
                </div>
              </div>
              <ShieldCheck className="w-6 h-6 text-emerald-500/40 hidden sm:block" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <ProfileInput
                label="Full Name"
                value={name}
                setValue={setName}
                icon={<User className="w-3.5 h-3.5 text-blue-500" />}
                placeholder="Enter your full name"
              />

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Droplet className="w-3.5 h-3.5 text-rose-500" />
                  <span>Blood Group</span>
                </label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold bg-white/90 dark:bg-[#0b1329] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
                >
                  <option value="">Select blood group...</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map(
                    (bg) => (
                      <option key={bg} value={bg}>
                        {bg}
                      </option>
                    )
                  )}
                </select>
              </div>

              <ProfileInput
                label="Age"
                value={age}
                setValue={setAge}
                icon={<Calendar className="w-3.5 h-3.5 text-indigo-500" />}
                placeholder="e.g. 28"
                type="number"
              />

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-blue-500" />
                  <span>Gender</span>
                </label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold bg-white/90 dark:bg-[#0b1329] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
                >
                  <option value="">Select gender...</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-5 border-t border-slate-200/70 dark:border-white/[0.07]">
              <ProfileInput
                label="Height (cm)"
                value={height}
                setValue={setHeight}
                icon={<Ruler className="w-3.5 h-3.5 text-sky-500" />}
                placeholder="e.g. 175"
                type="number"
              />

              <ProfileInput
                label="Weight (kg)"
                value={weight}
                setValue={setWeight}
                icon={<Weight className="w-3.5 h-3.5 text-emerald-500" />}
                placeholder="e.g. 70"
                type="number"
              />

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-500" />
                  <span>Activity Level</span>
                </label>
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold bg-white/90 dark:bg-[#0b1329] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
                >
                  <option value="">Select activity level...</option>
                  <option value="Sedentary">Sedentary</option>
                  <option value="Moderate">Moderate</option>
                  <option value="Active">Active</option>
                  <option value="Professional">Professional</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Primary Health Goal</span>
                </label>
                <select
                  value={healthGoal}
                  onChange={(e) => setHealthGoal(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl text-sm font-semibold bg-white/90 dark:bg-[#0b1329] border border-slate-200/85 dark:border-white/[0.08] text-slate-900 dark:text-white focus:outline-none focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/15 transition-all cursor-pointer"
                >
                  <option value="">Select health goal...</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Weight Loss">Weight Loss</option>
                  <option value="Muscle Gain">Muscle Gain</option>
                  <option value="Recovery">Recovery</option>
                </select>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-200/70 dark:border-white/[0.07] flex justify-end">
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-500 hover:opacity-95 text-white font-bold text-sm shadow-lg shadow-blue-600/25 hover:-translate-y-0.5 active:translate-y-0 transition-all inline-flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? "Saving Changes..." : "Save Profile"}</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: SNAPSHOT & ACCOUNT SIDEBAR */}
        <div className="lg:col-span-4 space-y-5">
          {/* Completeness & Live BMI Card */}
          <div className="glass-refraction rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-6 shadow-sm space-y-5">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-600 dark:text-slate-300">
                  Profile Completeness
                </span>
                <span className="text-blue-600 dark:text-emerald-400">
                  {completenessPct}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-200/80 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 transition-all duration-700"
                  style={{ width: `${completenessPct}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400">
                {filledCount} of 8 biometric fields completed
              </p>
            </div>

            {bmi !== null && bmiCategory && (
              <div className="pt-4 border-t border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Calculated BMI
                  </p>
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                    {bmi}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border ${bmiCategory.color}`}
                >
                  {bmiCategory.label}
                </span>
              </div>
            )}
          </div>

          {/* AI Personalization */}
          <div className="glass-refraction rounded-3xl border border-white/80 dark:border-white/[0.08] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                <Sparkles className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                AI Personalization
              </h3>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Your age, blood group, and health goals help CareCompass tailor lab report explanations and preventive recommendations.
            </p>
          </div>

          {/* Sign Out Card */}
          <div className="rounded-3xl border border-rose-500/20 bg-rose-500/[0.04] dark:bg-rose-500/[0.03] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
                <LogOut className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Account Session
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Sign out from this device
                </p>
              </div>
            </div>

            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full py-3 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md shadow-rose-600/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {loggingOut ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <LogOut className="w-4 h-4" />
              )}
              <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
