"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { logout } from "@/services/authService";
import { useRouter, usePathname } from "next/navigation";
import { useTheme } from "@/context/ThemeContext";
import { useEffect, useState } from "react";
import { getUserProfile } from "@/services/userService";

import {
  Home,
  FileText,
  Pill,
  LineChart,
  Clock,
  FlaskConical,
  Brain,
  HeartPulse,
  Bot,
  User,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  LogOut,
  Settings,
  Twitter,
  Linkedin,
  Github,
  Info
} from "lucide-react";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    const fetchProfile = async () => {
      if (user?.uid) {
        try {
          const profile: any = await getUserProfile(user.uid);
          if (profile?.photoURL) {
            setProfilePhoto(profile.photoURL);
          }
        } catch (error) {
          console.error("Sidebar Bio-Retrieval Error:", error);
        }
      }
    };
    fetchProfile();
  }, [user]);

  if (loading || !user) {
    return null;
  }

  const handleLogout = async () => {
    await logout();
    router.push("/auth/login");
  };

  const iconClasses = (path: string) => {
    const isActive = pathname === path;

    return `w-[18px] h-[18px] transition-all duration-300 ${
      isActive
        ? "text-blue-600 dark:text-emerald-400"
        : "text-slate-500 dark:text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-300"
    }`;
  };

  const navGroups = [
    {
      title: "Overview",
      items: [
        { href: "/dashboard", icon: <Home className={iconClasses("/dashboard")} />, label: "Dashboard" },
        { href: "/dashboard/health", icon: <LineChart className={iconClasses("/dashboard/health")} />, label: "Health Tracking" },
        { href: "/dashboard/chat", icon: <Bot className={iconClasses("/dashboard/chat")} />, label: "AI Health Chat" },
      ],
    },
    {
      title: "Clinical AI",
      items: [
        { href: "/dashboard/report", icon: <FileText className={iconClasses("/dashboard/report")} />, label: "Report Explainer" },
        { href: "/dashboard/prescription", icon: <Pill className={iconClasses("/dashboard/prescription")} />, label: "Simplify Prescription" },
        { href: "/dashboard/medicine", icon: <FlaskConical className={iconClasses("/dashboard/medicine")} />, label: "Medicine Describer" },
        { href: "/dashboard/disease-predictor", icon: <Brain className={iconClasses("/dashboard/disease-predictor")} />, label: "Disease Predictor" },
      ],
    },
    {
      title: "Care & Info",
      items: [
        { href: "/dashboard/reminders", icon: <Clock className={iconClasses("/dashboard/reminders")} />, label: "Medicine Reminders" },
        { href: "/dashboard/emergency", icon: <HeartPulse className={iconClasses("/dashboard/emergency")} />, label: "Emergency Card" },
        { href: "/about", icon: <Info className={iconClasses("/about")} />, label: "About Us" },
      ],
    },
  ];

  return (
    <div className="relative min-h-screen flex overflow-x-hidden text-gray-900 dark:text-gray-100 transition-colors duration-700">

      {/* MOBILE OVERLAY */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] lg:hidden animate-in fade-in duration-300" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* SIDEBAR (Liquid Glass) */}
      <aside
        className={`
          ${collapsed ? "w-20 px-3" : "w-[268px] px-4"}
          ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          py-5 fixed top-0 left-0 h-screen z-[110] border-r border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.04] bg-white/75 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 shadow-[8px_0_40px_-15px_rgba(15,23,42,0.08)] dark:shadow-[8px_0_50px_-15px_rgba(0,0,0,0.65)] flex flex-col transition-all duration-500 ease-in-out group/sidebar
        `}
      >
        {/* Ambient Glows */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-500/[0.04] via-transparent to-emerald-500/[0.04] pointer-events-none" />
        <div className="absolute -top-20 -left-20 w-48 h-48 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="absolute top-0 right-0 w-[1px] h-full bg-gradient-to-b from-transparent via-blue-500/30 to-transparent opacity-0 group-hover/sidebar:opacity-100 transition-opacity duration-700" />

        {/* Edge Collapse Button */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3.5 top-8 hidden lg:flex items-center justify-center w-7 h-7 rounded-full bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/[0.14] shadow-md hover:shadow-lg hover:border-blue-500/40 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:scale-110 active:scale-95 transition-all z-[120] focus:outline-none cursor-pointer group"
          aria-label="Toggle Sidebar"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          ) : (
            <PanelLeftClose className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          )}
        </button>

        {/* Brand */}
        <div className={`mb-5 relative ${collapsed ? "px-0" : "px-2"}`}>
          <Link
            href="/dashboard"
            className={`flex items-center ${
              collapsed ? "justify-center" : "gap-3"
            } transition-all duration-300 group/logo`}
          >
            <div className="relative flex-shrink-0 p-1.5 rounded-xl bg-gradient-to-tr from-blue-500/10 via-indigo-500/10 to-emerald-500/10 border border-white/70 dark:border-white/[0.08] shadow-sm">
              <div className="absolute -inset-1.5 bg-gradient-to-tr from-blue-600 to-emerald-500 rounded-2xl blur-lg opacity-0 group-hover/logo:opacity-35 transition-opacity duration-500" />
              <img
                src="/logo.png"
                alt="CareCompass Logo"
                className="w-7 h-7 object-contain relative z-10 transition-transform duration-300 group-hover/logo:scale-110"
              />
            </div>

            {!collapsed && (
              <div className="flex flex-col text-left">
                <h1 className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-600 to-emerald-500 dark:from-white dark:via-blue-400 dark:to-emerald-400 bg-clip-text text-transparent leading-none">
                  CareCompass
                </h1>

                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_6px_rgba(16,185,129,0.8)]" />
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide leading-none">
                    Neural Core
                  </p>
                </div>
              </div>
            )}
          </Link>

          <div className="mt-4 h-px bg-gradient-to-r from-transparent via-slate-200/80 dark:via-white/[0.08] to-transparent" />
        </div>

        {/* Navigation */}
        <nav aria-label="Dashboard Navigation" className="flex flex-col gap-4 flex-1 overflow-y-auto overflow-x-hidden pr-1 scrollbar-none">
          {navGroups.map((group, groupIndex) => (
            <div key={group.title} className="flex flex-col gap-1">
              {!collapsed ? (
                <div className="px-3 mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500 text-left">
                  {group.title}
                </div>
              ) : (
                groupIndex > 0 && (
                  <div className="mx-3 my-1 h-px bg-slate-200/70 dark:bg-white/[0.06]" />
                )
              )}
              {group.items.map((item) => (
                <NavItem
                  key={item.href}
                  {...item}
                  collapsed={collapsed}
                  pathname={pathname}
                  onClick={() => setMobileMenuOpen(false)}
                />
              ))}
            </div>
          ))}
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto pt-3 border-t border-slate-200/70 dark:border-white/[0.08] relative space-y-2.5">
          <NavItem
            href="/dashboard/profile"
            icon={<User className={iconClasses("/dashboard/profile")} />}
            label="Profile Settings"
            collapsed={collapsed}
            pathname={pathname}
            onClick={() => setMobileMenuOpen(false)}
          />

          {user && (
            collapsed ? (
              <div className="flex flex-col items-center gap-2 pt-1">
                <Link
                  href="/dashboard/profile"
                  title={user.email || "Profile"}
                  className="relative group/avatar"
                >
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full blur opacity-30 group-hover/avatar:opacity-60 transition duration-300" />
                  {profilePhoto ? (
                    <img src={profilePhoto} className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-800 relative z-10" alt="Profile" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 border-2 border-white dark:border-slate-700 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400 relative z-10 uppercase">
                      {user.email?.charAt(0)}
                    </div>
                  )}
                </Link>
                <button
                  onClick={handleLogout}
                  title="Log out"
                  aria-label="Log out"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="p-2.5 rounded-2xl bg-gradient-to-br from-slate-100/80 via-white/60 to-blue-50/50 dark:from-white/[0.05] dark:via-white/[0.02] dark:to-blue-500/[0.04] border border-white/80 dark:border-white/[0.08] shadow-sm flex items-center gap-2.5">
                <Link href="/dashboard/profile" className="relative shrink-0 group/avatar">
                  <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-600 to-emerald-500 rounded-full blur opacity-25 group-hover/avatar:opacity-60 transition duration-300" />
                  {profilePhoto ? (
                    <img src={profilePhoto} className="w-9 h-9 rounded-full object-cover border-2 border-white dark:border-slate-800 relative z-10" alt="Profile" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-white dark:bg-slate-800 border-2 border-white dark:border-slate-700 flex items-center justify-center text-xs font-bold text-blue-600 dark:text-blue-400 relative z-10 uppercase">
                      {user.email?.charAt(0)}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900 z-20" />
                </Link>

                <div className="min-w-0 flex-1 text-left">
                  <div className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider leading-none mb-1">
                    Active Session
                  </div>
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                    {user.email}
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  title="Log out"
                  aria-label="Log out"
                  className="p-2 rounded-xl text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            )
          )}
        </div>
      </aside>

      {/* Spacer to keep main content from going under the fixed sidebar */}
      <div className={`hidden lg:block shrink-0 transition-all duration-500 ${collapsed ? "w-20" : "w-[268px]"}`} />

      {/* MAIN CONTENT */}
      <main className="flex-1 flex flex-col">
        {/* Header (Liquid Glass) */}
        <header className="h-16 sm:h-[74px] px-4 sm:px-6 md:px-10 flex items-center justify-between border-b border-slate-200/70 dark:border-white/[0.07] backdrop-blur-2xl bg-white/70 dark:bg-[#050b18]/70 sticky top-0 z-30 transition-colors duration-500">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden p-2 rounded-xl bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] text-slate-800 dark:text-white shadow-xs"
            >
              <PanelLeftOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 dark:text-slate-500">
                <span>CareCompass</span>
                <span>/</span>
                <span className="text-blue-600 dark:text-blue-400">Workspace</span>
              </div>
              <h2 className="text-base sm:text-xl md:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                {
                  ({
                    "/dashboard": "Health Overview",
                    "/dashboard/health": "Health Tracking",
                    "/dashboard/chat": "AI Health Chat",
                    "/dashboard/report": "Report Explainer",
                    "/dashboard/prescription": "Prescription Simplifier",
                    "/dashboard/medicine": "Medicine Describer",
                    "/dashboard/disease-predictor": "Disease Predictor",
                    "/dashboard/reminders": "Medicine Reminders",
                    "/dashboard/emergency": "Emergency Medical ID",
                    "/dashboard/profile": "Profile Settings",
                  } as Record<string, string>)[pathname] || "Bio-Status Center"
                }
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <button
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.1] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-sm group cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600" />
              )}
            </button>

            <div className="hidden md:flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 tracking-wide">
                Gemini Core Ready
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className="flex-1 p-3 sm:p-6 md:p-10 overflow-y-auto">
          <div className="max-w-[1400px] mx-auto">{children}</div>
        </div>

        {/* ─── DASHBOARD FOOTER (Liquid Glass) ─── */}
        <footer className="mt-auto relative border-t border-white/80 dark:border-white/[0.08] ring-1 ring-inset ring-white/40 dark:ring-white/[0.03] bg-white/65 dark:bg-[#060d1f]/80 backdrop-blur-2xl backdrop-saturate-150 overflow-hidden">
          <div className="pointer-events-none absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/45 to-transparent" />
          <div className="pointer-events-none absolute -bottom-24 right-10 w-64 h-64 rounded-full bg-blue-500/[0.06] blur-3xl" />

          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 pt-6 sm:pt-10 pb-5 sm:pb-6 relative z-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-8 mb-5 sm:mb-8">
              {/* Brand & Socials */}
              <div className="md:col-span-5 space-y-4">
                <Link href="/dashboard" className="inline-flex items-center gap-3 group">
                  <div className="p-1.5 rounded-xl bg-gradient-to-tr from-blue-500/10 via-indigo-500/10 to-emerald-500/10 border border-white/70 dark:border-white/[0.08] shadow-sm">
                    <img
                      src="/logo.png"
                      alt="CareCompass"
                      className="w-7 h-7 transition-transform duration-300 group-hover:scale-110"
                    />
                  </div>
                  <div>
                    <span className="text-lg font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-blue-600 to-emerald-500 dark:from-white dark:via-blue-400 dark:to-emerald-400 bg-clip-text text-transparent block leading-none">
                      CareCompass
                    </span>
                    <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 tracking-wide">
                      AI Health Intelligence
                    </span>
                  </div>
                </Link>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm">
                  Unified clinical clarity for lab reports, prescriptions, medication adherence, and emergency readiness — powered by Google Gemini.
                </p>

                <div className="flex items-center gap-2.5 pt-1">
                  {[
                    {
                      label: "Instagram",
                      icon: (
                        <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932 6.064-6.932zm-1.292 19.494h2.039L6.486 3.24H4.298l13.311 17.407z" />
                        </svg>
                      ),
                      href: "https://www.instagram.com/__ninja18__/",
                    },
                    { label: "LinkedIn", icon: <Linkedin size={14} />, href: "https://www.linkedin.com/in/rudraksh-ganguly-411a39328/" },
                    { label: "GitHub", icon: <Github size={14} />, href: "https://github.com/Rudraksh2004" },
                  ].map((soc) => (
                    <a
                      key={soc.label}
                      href={soc.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={soc.label}
                      className="w-8 h-8 rounded-full bg-white/80 dark:bg-white/[0.05] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 hover:border-blue-500/35 hover:-translate-y-0.5 transition-all shadow-sm"
                    >
                      {soc.icon}
                    </a>
                  ))}
                </div>
              </div>

              {/* Clinical Modules */}
              <div className="md:col-span-3">
                <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.18em] mb-3.5">
                  Clinical Tools
                </h4>
                <div className="flex flex-col gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                  <Link href="/dashboard/report" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                    Report Explainer
                  </Link>
                  <Link href="/dashboard/disease-predictor" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                    Disease Predictor
                  </Link>
                  <Link href="/dashboard/prescription" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                    Prescription Simplifier
                  </Link>
                  <Link href="/dashboard/chat" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                    AI Health Chat
                  </Link>
                </div>
              </div>

              {/* Care & Safety */}
              <div className="md:col-span-4 space-y-4">
                <div>
                  <h4 className="text-[11px] font-bold text-slate-900 dark:text-white uppercase tracking-[0.18em] mb-3.5">
                    Care &amp; Platform
                  </h4>
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                    <Link href="/dashboard/reminders" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                      Reminders
                    </Link>
                    <Link href="/dashboard/health" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                      Health Tracking
                    </Link>
                    <Link href="/dashboard/emergency" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                      Emergency Card
                    </Link>
                    <Link href="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors w-fit">
                      About Us
                    </Link>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-100/70 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/[0.06] text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Informational health companion only. Always consult a qualified physician for medical decisions.
                </div>
              </div>
            </div>

            {/* Bottom Status Row */}
            <div className="pt-5 border-t border-slate-200/70 dark:border-white/[0.06] flex flex-col sm:flex-row justify-between items-center gap-3 text-xs">
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                © {new Date().getFullYear()} CareCompass. All rights reserved.
              </p>
              <div className="flex items-center gap-3">
                <span className="px-2.5 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-semibold text-blue-600 dark:text-blue-400">
                  Encrypted Silos
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500" />
                  </span>
                  Core Active
                </span>
              </div>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}

function NavItem({
  href,
  icon,
  label,
  collapsed,
  pathname,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  collapsed: boolean;
  pathname: string;
  onClick?: () => void;
}) {
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`group relative flex items-center ${
        collapsed ? "justify-center px-0 w-full" : "gap-3 px-2.5 w-full"
      } py-2 rounded-xl transition-all duration-300 overflow-hidden ${
        isActive
          ? "bg-gradient-to-r from-blue-500/[0.12] via-indigo-500/[0.06] to-white/70 dark:from-blue-500/[0.18] dark:via-emerald-500/[0.08] dark:to-white/[0.03] text-blue-700 dark:text-emerald-300 shadow-sm border border-blue-200/70 dark:border-white/[0.12] font-semibold"
          : "text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/70 dark:hover:bg-white/[0.05] border border-transparent hover:border-white/70 dark:hover:border-white/[0.06] font-medium"
      }`}
    >
      {/* Active left accent bar */}
      {isActive && (
        <div className="absolute inset-y-2 left-0 w-1 bg-gradient-to-b from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-300 rounded-r-full shadow-[0_0_10px_rgba(59,130,246,0.6)] z-20" />
      )}

      <div
        className={`flex items-center justify-center w-8 h-8 rounded-lg shrink-0 z-10 transition-all duration-300 ${
          isActive
            ? "bg-white dark:bg-white/10 shadow-sm ring-1 ring-blue-500/20 dark:ring-emerald-400/20"
            : "bg-slate-100/70 dark:bg-white/[0.04] group-hover:bg-white dark:group-hover:bg-white/[0.08] group-hover:scale-105"
        }`}
      >
        {icon}
      </div>

      {!collapsed && (
        <span className="whitespace-nowrap truncate text-[13px] tracking-tight">
          {label}
        </span>
      )}
    </Link>
  );
}