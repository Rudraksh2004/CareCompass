"use client";

import { useState, useMemo } from "react";
import { signup } from "@/services/authService";
import { createUserProfile } from "@/services/userService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  User,
  Calendar,
  Droplets,
  Mail,
  Lock,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ChevronDown,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { getFirebaseAuthErrorMessage } from "@/lib/authErrors";

export default function SignupPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const passwordStrength = useMemo(() => {
    if (!password) return { score: 0, label: "", color: "" };
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500 text-rose-600 dark:text-rose-400" };
    if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500 text-amber-600 dark:text-amber-400" };
    if (score === 3) return { score: 3, label: "Good", color: "bg-blue-500 text-blue-600 dark:text-blue-400" };
    return { score: 4, label: "Strong", color: "bg-emerald-500 text-emerald-600 dark:text-emerald-400" };
  }, [password]);

  const handleSignup = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!name || !age || !bloodGroup || !email || !password) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const userCredential = await signup(email.trim(), password);
      try {
        await createUserProfile(userCredential.user.uid, {
          name: name.trim(),
          age: Number(age),
          bloodGroup,
          email: email.trim(),
        });
      } catch (profileErr) {
        console.warn("User created, but initial profile sync failed:", profileErr);
      }
      router.push("/dashboard");
    } catch (err) {
      setError(getFirebaseAuthErrorMessage(err, "signup"));
    }
    setLoading(false);
  };

  const baseInput =
    "w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all";

  return (
    <AuthShell mode="signup">
      <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-white/90 via-slate-200/60 to-slate-200/30 dark:from-white/15 dark:via-white/5 dark:to-transparent shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65)] animate-fade-in-up">
        <form
          onSubmit={handleSignup}
          className="rounded-[calc(1.5rem-1px)] bg-white/85 dark:bg-[#080f1e]/85 backdrop-blur-2xl p-7 sm:p-8 border border-white/60 dark:border-white/[0.06]"
        >
          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Create your account
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Set up your personalized health profile in seconds.
            </p>
          </div>

          <div className="space-y-4">
            {/* Name + Age */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label
                  htmlFor="signup-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="signup-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    className={baseInput}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="signup-age"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                >
                  Age
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                  <input
                    id="signup-age"
                    type="number"
                    min={1}
                    max={120}
                    placeholder="28"
                    className={baseInput}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            {/* Blood Group */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="signup-blood"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Blood group
                </label>
                <span className="text-[11px] text-slate-400 dark:text-slate-500">
                  Pre-fills Emergency ID
                </span>
              </div>
              <div className="relative">
                <Droplets className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-rose-500/80 pointer-events-none" />
                <select
                  id="signup-blood"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.04] text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all appearance-none cursor-pointer"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  required
                >
                  <option value="" className="dark:bg-slate-900">
                    Select blood group
                  </option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                    <option key={bg} value={bg} className="dark:bg-slate-900">
                      {bg}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={baseInput}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="signup-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="signup-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Create a strong password"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-500 transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Password strength meter */}
              {password.length > 0 && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`h-1 rounded-full transition-colors duration-300 ${
                          step <= passwordStrength.score
                            ? passwordStrength.color.split(" ")[0]
                            : "bg-slate-200 dark:bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-[11px] font-semibold ${passwordStrength.color.split(" ").slice(1).join(" ")}`}>
                    {passwordStrength.label}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 dark:border-rose-500/25 bg-rose-50/90 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-6 group w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white py-3.5 rounded-xl font-semibold text-sm shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/35 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Creating account...</span>
              </>
            ) : (
              <>
                <span>Create Free Account</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
              Already have an account?
            </span>
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
          </div>

          {/* Login Link */}
          <Link
            href="/auth/login"
            className="w-full py-3 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.06] text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center transition-all"
          >
            Sign In Instead
          </Link>
        </form>
      </div>
    </AuthShell>
  );
}
