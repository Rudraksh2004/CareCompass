"use client";

import { useState } from "react";
import { login } from "@/services/authService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  Lock,
  Mail,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { getFirebaseAuthErrorMessage } from "@/lib/authErrors";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email.trim(), password);
      router.push("/dashboard");
    } catch (err) {
      setError(getFirebaseAuthErrorMessage(err, "login"));
    }
    setLoading(false);
  };

  return (
    <AuthShell mode="login">
      <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-blue-500/30 via-slate-200/70 to-slate-200/30 dark:from-blue-400/25 dark:via-white/10 dark:to-transparent shadow-[0_28px_70px_-15px_rgba(37,99,235,0.16)] dark:shadow-[0_32px_80px_-15px_rgba(0,0,0,0.75)] animate-fade-in-up">
        <form
          onSubmit={handleLogin}
          className="relative overflow-hidden rounded-[calc(1.5rem-1px)] bg-white/90 dark:bg-[#081020]/90 backdrop-blur-2xl p-5 sm:p-7 border border-white/70 dark:border-white/[0.06]"
        >
          {/* Top specular highlight */}
          <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/60 dark:via-blue-400/50 to-transparent" />

          <div className="mb-5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[11px] font-semibold text-blue-600 dark:text-blue-400 mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Secure Member Access</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Sign in to CareCompass
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
              Enter your credentials to access your private health dashboard.
            </p>
          </div>

          <div className="space-y-3.5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
              >
                Email address
              </label>
              <div className="group relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-slate-50/70 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:bg-white dark:focus:bg-white/[0.06] focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
              </div>
              <div className="group relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-slate-50/70 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:bg-white dark:focus:bg-white/[0.06] focus:outline-none focus:ring-4 focus:ring-blue-500/15 focus:border-blue-500 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 dark:border-rose-500/25 bg-rose-50/90 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-5 group relative w-full bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 dark:from-blue-500 dark:via-indigo-500 dark:to-blue-600 hover:from-blue-600 hover:via-indigo-600 hover:to-blue-600 dark:hover:from-blue-400 dark:hover:via-indigo-400 dark:hover:to-blue-500 text-white py-3 rounded-xl font-semibold text-sm shadow-lg shadow-slate-900/15 dark:shadow-blue-500/25 hover:shadow-xl hover:shadow-blue-600/20 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In to Vault</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-4">
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">
              New to CareCompass?
            </span>
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
          </div>

          {/* Signup Link */}
          <Link
            href="/auth/signup"
            className="group w-full py-2.5 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/75 dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.07] hover:border-slate-300 dark:hover:border-white/20 text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-all"
          >
            <span>Create a Free Account</span>
            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-700 dark:group-hover:text-white group-hover:translate-x-0.5 transition-all" />
          </Link>
        </form>
      </div>
    </AuthShell>
  );
}
