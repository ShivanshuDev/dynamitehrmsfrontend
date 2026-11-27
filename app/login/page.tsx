"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  Loader2,
  AlertTriangle,
  XCircle,
  Building2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Zap,
  Users,
  Award,
  CreditCard,
  Laptop,
  Flame,
} from "lucide-react";
import { useAuth } from "@/providers/AuthProvider";
import { CompanyRegisterForm } from "@/components/company/CompanyRegisterForm";
import HyperscaleStressTester from "@/components/auth/HyperscaleStressTester";

const LoginSchema = z.object({
  email: z.string().email("Enter a valid corporate email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  rememberMe: z.boolean().optional(),
});

type LoginFormData = z.infer<typeof LoginSchema>;

const DEMO_ACCOUNTS = [
  {
    role: "Super Admin",
    email: "superadmin@weardynamite.com",
    badge: "👑 Full Access",
  },
  {
    role: "HR Manager",
    email: "hr@weardynamite.com",
    badge: "👔 People Ops",
  },
  {
    role: "Staff Member",
    email: "employee@weardynamite.com",
    badge: "💻 Self-Service",
  },
];

function LoginForm() {
  const { login, isLoading } = useAuth();
  const [activeMode, setActiveMode] = useState<"login" | "register">("login");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [showStressTester, setShowStressTester] = useState(false);

  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const reasonMsg = searchParams.get("msg");

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(LoginSchema),
    defaultValues: {
      email: "superadmin@weardynamite.com",
      password: "password123",
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setLoginError(null);
    try {
      await login({
        email: data.email,
        password: data.password,
        rememberMe: data.rememberMe,
      });
    } catch (err: unknown) {
      setLoginError((err as Error).message || "Invalid credentials. Please verify your email and password.");
    }
  };

  const handleQuickFill = (email: string) => {
    setValue("email", email, { shouldValidate: true });
    setValue("password", "password123", { shouldValidate: true });
    setLoginError(null);
  };

  return (
    <div className={`relative w-full z-10 transition-all duration-300 ${activeMode === "login" ? "my-auto" : "my-0"}`}>
      {activeMode === "register" ? (
        <div className="dark mx-auto w-full max-w-5xl transition-all duration-300">
          {/* Header Return Bar */}
          <div className="mb-6 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setActiveMode("login")}
              className="group flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/80 px-4 py-2.5 text-xs font-semibold text-slate-300 shadow-lg backdrop-blur-xl transition hover:border-indigo-500/50 hover:bg-slate-800 hover:text-white cursor-pointer"
            >
              <span>← Back to Workspace Sign In</span>
            </button>
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-400">
                Corporate Entity Incorporation Portal
              </span>
            </div>
          </div>
          <CompanyRegisterForm onBackToLogin={() => setActiveMode("login")} />
        </div>
      ) : (
        <div className="mx-auto max-w-6xl">
          {/* Main Card Container with Two-Column Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Brand Showcase Column */}
            <div className="lg:col-span-6 xl:col-span-7 flex flex-col justify-between space-y-8 py-2">
              <div>
                {/* Brand Monogram & Live Pill */}
                <div className="flex items-center gap-3">
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 font-extrabold text-white shadow-xl shadow-indigo-600/30">
                    <span className="text-lg tracking-wider">WD</span>
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-2">
                      Dynamite HRMS
                      <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold text-indigo-300">
                        v2.4 Enterprise
                      </span>
                    </h2>
                    <p className="text-xs text-slate-400 font-medium">
                      Enterprise Workforce Management & Lifecycle Operating System
                    </p>
                  </div>
                </div>

                {/* Hero Headline */}
                <div className="mt-8 space-y-4">
                  <h1 className="text-3xl sm:text-4xl xl:text-5xl font-black tracking-tight text-white leading-[1.18]">
                    Intelligent workforce governance for{" "}
                    <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                      modern high-growth teams.
                    </span>
                  </h1>
                  <p className="text-sm text-slate-300/85 leading-relaxed max-w-xl">
                    Unified Human Capital Management integrating full ATS recruitment, biometric attendance, instant payroll disbursement, CR-80 physical ID badges, performance OKRs, and exit offboarding.
                  </p>
                </div>

                {/* Key Feature Highlights Grid */}
                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-xl">
                  <div className="flex items-start gap-3 rounded-2xl border border-white/5 bg-slate-900/50 p-3.5 backdrop-blur-md">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                      <Zap size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Full Lifecycle HRMS</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Hire to Retire automated workflow</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-white/5 bg-slate-900/50 p-3.5 backdrop-blur-md">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <CreditCard size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Automated Payroll</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">TDS, PF, ESIC & FnF computation</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-white/5 bg-slate-900/50 p-3.5 backdrop-blur-md">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                      <Award size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">ATS & OKR Reviews</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">Kanban pipeline & appraisals</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-2xl border border-white/5 bg-slate-900/50 p-3.5 backdrop-blur-md">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                      <ShieldCheck size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Zero-Trust RBAC</h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">256-bit encryption & role matrix</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Testimonial / Trust Card */}
              <div className="hidden sm:flex items-center justify-between rounded-2xl border border-white/10 bg-slate-900/40 p-4 backdrop-blur-xl">
                <div className="flex items-center gap-3">
                  <div className="flex -space-x-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-[10px] font-bold text-white border-2 border-slate-900">
                      S
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-emerald-600 to-teal-600 text-[10px] font-bold text-white border-2 border-slate-900">
                      A
                    </div>
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-rose-600 to-amber-600 text-[10px] font-bold text-white border-2 border-slate-900">
                      R
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">Active Workforce Synchronized</p>
                    <p className="text-[11px] text-slate-400">Bangalore HQ & distributed international teams</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-400">
                  <CheckCircle2 size={14} />
                  <span>99.99% Uptime</span>
                </div>
              </div>
            </div>

            {/* Right Interactive Login Form Column */}
            <div className="lg:col-span-6 xl:col-span-5">
              <div className="relative overflow-hidden rounded-[32px] border border-white/15 bg-slate-900/80 p-6 sm:p-9 shadow-2xl backdrop-blur-2xl">
                {/* Subtle top rainbow light filament */}
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-indigo-500 via-purple-500 to-pink-500" />

                {/* Form Mode Tabs Switcher */}
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-white">
                      Sign In to Workspace
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Enter authorized corporate credentials
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowStressTester(true)}
                      className="flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20 cursor-pointer"
                      title="Test 10 Million Concurrent Login SLA Benchmark"
                    >
                      <Flame size={13} className="text-rose-400 animate-pulse" />
                      <span>10M Benchmark</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setActiveMode("register")}
                      className="flex items-center gap-1.5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/20 cursor-pointer"
                    >
                      <Building2 size={13} />
                      <span>Register Co.</span>
                    </button>
                  </div>
                </div>

                {/* Quick Demo Accounts Helper Bar */}
                <div className="mt-5 rounded-2xl border border-white/10 bg-slate-800/40 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                      <Sparkles size={11} className="text-amber-400" />
                      1-Click Instant Demo Credentials:
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.email}
                        type="button"
                        onClick={() => handleQuickFill(acc.email)}
                        className="group flex flex-col items-center justify-center rounded-xl border border-white/5 bg-slate-800/80 py-1.5 px-1 text-center transition hover:border-indigo-500/50 hover:bg-indigo-600/20 cursor-pointer"
                      >
                        <span className="text-[11px] font-bold text-white group-hover:text-indigo-300">
                          {acc.badge}
                        </span>
                        <span className="text-[9px] text-slate-400 truncate max-w-full">
                          {acc.role}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Deactivation / Immediate Revocation Banner */}
                {reason === "account_inactive" && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                    <AlertTriangle size={18} className="mt-0.5 shrink-0 text-rose-400" />
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[11px] text-rose-300">
                        Session Terminated — Account Not Active
                      </p>
                      <p className="mt-1 text-rose-200">
                        {reasonMsg ||
                          "Your account status is currently not active. Only active accounts can sign in or maintain an active session."}
                      </p>
                    </div>
                  </div>
                )}

                {/* Login Rejection Alert */}
                {loginError && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                    <XCircle size={18} className="mt-0.5 shrink-0 text-amber-400" />
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[11px] text-amber-300">
                        Access Denied
                      </p>
                      <p className="mt-1 text-amber-200">{loginError}</p>
                    </div>
                  </div>
                )}

                {/* Main Login Form */}
                <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
                  {/* Email Input */}
                  <div>
                    <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                      Corporate Work Email
                    </label>
                    <div className="relative mt-1.5">
                      <Mail className="absolute left-3.5 top-3 text-slate-400" size={17} />
                      <input
                        {...register("email")}
                        type="email"
                        placeholder="name@company.com"
                        className="w-full rounded-xl border border-white/10 bg-slate-800/60 py-2.5 pl-10 pr-4 text-xs font-medium text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:bg-slate-800/90 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p>
                    )}
                  </div>

                  {/* Password Input */}
                  <div>
                    <div className="flex items-center justify-between">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-300">
                        Password
                      </label>
                      <Link
                        href="/forgot-password"
                        className="text-xs font-semibold text-indigo-400 transition hover:text-indigo-300 hover:underline"
                      >
                        Forgot Password?
                      </Link>
                    </div>
                    <div className="relative mt-1.5">
                      <Lock className="absolute left-3.5 top-3 text-slate-400" size={17} />
                      <input
                        {...register("password")}
                        type={showPassword ? "text" : "password"}
                        placeholder="••••••••••••"
                        className="w-full rounded-xl border border-white/10 bg-slate-800/60 py-2.5 pl-10 pr-11 text-xs font-medium text-white placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:bg-slate-800/90 focus:ring-2 focus:ring-indigo-500/20"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-200 transition cursor-pointer"
                      >
                        {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="mt-1 text-xs text-rose-400">{errors.password.message}</p>
                    )}
                  </div>

                  {/* Remember Me */}
                  <div className="flex items-center">
                    <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
                      <input
                        type="checkbox"
                        {...register("rememberMe")}
                        className="h-4 w-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500"
                      />
                      <span>Remember this device for 30 days</span>
                    </label>
                  </div>

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="mt-2 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 py-3 text-xs font-bold uppercase tracking-wider text-white shadow-xl shadow-indigo-600/35 transition-all hover:from-indigo-500 hover:to-purple-500 hover:shadow-indigo-600/50 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        Verifying Credentials...
                      </>
                    ) : (
                      <>
                        <span>Sign In to Dashboard</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </form>

                {/* Trust Badges Footer */}
                <div className="mt-6 border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <ShieldCheck size={12} className="text-emerald-400" />
                    256-Bit SSL Encryption
                  </span>
                  <span>SOC-2 Type II</span>
                  <span>ISO 27001 Certified</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10 Million Concurrency SLA Benchmark Modal */}
      <HyperscaleStressTester
        isOpen={showStressTester}
        onClose={() => setShowStressTester(false)}
      />
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-start bg-[#070b14] px-4 py-6 sm:py-10">
      {/* Dynamic Ambient Aurora Glow Canvas & Background FX (Strictly clipped to prevent double scrollbars) */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-[450px] w-[450px] rounded-full bg-indigo-600/25 blur-[130px] animate-pulse" />
        <div className="absolute -bottom-32 -right-32 h-[480px] w-[480px] rounded-full bg-purple-600/20 blur-[140px]" />
        <div className="absolute top-1/2 left-1/3 -translate-y-1/2 h-[350px] w-[350px] rounded-full bg-cyan-500/15 blur-[120px]" />

        {/* Cyber Grid Texture Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(#4f46e5_1px,transparent_1px)] [background-size:28px_28px] opacity-15" />

        {/* Luminous Moving Screen Sweep Beam */}
        <div className="absolute -top-40 bottom-0 h-full w-72 -skew-x-12 bg-gradient-to-r from-transparent via-white/5 to-transparent blur-md animate-sweep-screen" />
      </div>

      <Suspense
        fallback={
          <div className="relative z-10 flex items-center gap-2 font-mono text-xs text-indigo-400">
            <Loader2 size={16} className="animate-spin" />
            Loading secure workspace...
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </div>
  );
}