"use client";

import { useState } from "react";
import { login } from "@/services/authService";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowRight, Lock, Mail, Eye, EyeOff, AlertCircle, Loader2 } from "lucide-react";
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
      <div className="relative rounded-3xl p-[1px] bg-gradient-to-b from-white/90 via-slate-200/60 to-slate-200/30 dark:from-white/15 dark:via-white/5 dark:to-transparent shadow-[0_24px_60px_-15px_rgba(15,23,42,0.12)] dark:shadow-[0_30px_70px_-15px_rgba(0,0,0,0.65)] animate-fade-in-up">
        <form
          onSubmit={handleLogin}
          className="rounded-[calc(1.5rem-1px)] bg-white/85 dark:bg-[#080f1e]/85 backdrop-blur-2xl p-7 sm:p-9 border border-white/60 dark:border-white/[0.06]"
        >
          <div className="mb-7">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              Sign in to CareCompass
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Enter your credentials to access your health dashboard.
            </p>
          </div>

          <div className="space-y-5">
            {/* Email */}
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2"
              >
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label
                  htmlFor="login-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/90 dark:bg-white/[0.04] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all"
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
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-xl border border-rose-200 dark:border-rose-500/25 bg-rose-50/90 dark:bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="mt-6 group w-full bg-slate-900 dark:bg-white hover:bg-slate-800 dark:hover:bg-slate-100 text-white dark:text-slate-950 py-3.5 rounded-xl font-semibold text-sm shadow-lg shadow-slate-900/15 dark:shadow-white/10 active:scale-[0.99] transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing in...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
            <span className="text-[11px] text-slate-400 dark:text-slate-500 font-medium">New to CareCompass?</span>
            <div className="flex-1 h-px bg-slate-200/80 dark:bg-white/[0.08]" />
          </div>

          {/* Signup Link */}
          <Link
            href="/auth/signup"
            className="w-full py-3 rounded-xl border border-slate-200/90 dark:border-white/[0.1] bg-white/70 dark:bg-white/[0.03] hover:bg-slate-50 dark:hover:bg-white/[0.06] text-sm font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-center transition-all"
          >
            Create a Free Account
          </Link>
        </form>
      </div>
    </AuthShell>
  );
}
