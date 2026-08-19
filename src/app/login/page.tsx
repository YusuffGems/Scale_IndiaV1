"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  ArrowRight,
  Check,
  Users,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { useAuthStore } from "@/store/authStore";
import { ensureSeeded } from "@/lib/db/seed";

const DEMO_ACCOUNTS = [
  {
    label: "Super Admin",
    id: "lssc@leatherssc.org",
    password: "Scale@2026",
  },
  {
    label: "Admin",
    id: "admin@leatherssc.org",
    password: "Admin@2026",
  },
];

const REMEMBER_KEY = "lssc_remembered_email";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();

  const signIn = useAuthStore((s) => s.signIn);

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [error, setError] = useState<string | null>(
    params.get("expired")
      ? "Your session timed out. Please sign in again."
      : null
  );

  useEffect(() => {
    ensureSeeded();

    const rememberedEmail =
      localStorage.getItem(REMEMBER_KEY);

    if (rememberedEmail) {
      setIdentifier(rememberedEmail);
      setRememberMe(true);
    }
  }, []);

  const submit = () => {
    setError(null);

    if (!identifier.trim()) {
      setError("Please enter your email or username.");
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    const result = signIn(
      identifier.trim(),
      password
    );

    if (!result.ok) {
      setError(
        result.message ??
          "Sign in failed. Please check your credentials."
      );
      return;
    }

    if (rememberMe) {
      localStorage.setItem(
        REMEMBER_KEY,
        identifier.trim()
      );
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }

    const user =
      useAuthStore.getState().user;

    router.replace(
      user?.role === "ASSESSOR"
        ? "/assessor"
        : "/dashboard"
    );
  };

  return (
    <main className="min-h-screen bg-[#f4f7fb] lg:grid lg:grid-cols-[1.05fr_0.95fr]">

      {/* LEFT BRAND PANEL */}
      <section className="relative hidden overflow-hidden bg-[#063b69] lg:flex">

        <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#0b75bd]/30 blur-3xl" />

        <div className="absolute -bottom-40 -right-32 h-[500px] w-[500px] rounded-full bg-[#f58220]/20 blur-3xl" />

        <div className="relative z-10 flex w-full flex-col justify-between p-14 xl:p-20">

          <div>

            <Image
              src="/logo.png"
              alt="SCALE INDIA"
              width={190}
              height={75}
              className="h-auto w-[175px] object-contain"
              priority
            />

            <div className="mt-20 max-w-xl">

              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-semibold text-white/80 backdrop-blur">
                <ShieldCheck size={15} />
                Secure Administrator Access
              </div>

              <h1 className="text-5xl font-bold leading-[1.08] tracking-tight text-white xl:text-6xl">
                Manage
                <span className="block text-[#f58220]">
                  Assessments.
                </span>
                Empower Skills.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-7 text-white/65">
                Centralized management of batches,
                candidates, assessors, assessments
                and results.
              </p>

            </div>

            <div className="mt-12 grid max-w-xl grid-cols-3 gap-3">

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                <div className="text-2xl font-bold text-white">
                  01
                </div>

                <div className="mt-1 text-xs text-white/50">
                  Manage Batches
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                <div className="text-2xl font-bold text-white">
                  02
                </div>

                <div className="mt-1 text-xs text-white/50">
                  Manage Assessors
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur">
                <div className="text-2xl font-bold text-white">
                  03
                </div>

                <div className="mt-1 text-xs text-white/50">
                  Track Results
                </div>
              </div>

            </div>

          </div>

          <div className="text-xs text-white/35">
            SCALE INDIA · Administrator Portal
          </div>

        </div>
      </section>

      {/* RIGHT LOGIN */}
      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">

        <div className="w-full max-w-[470px]">

          {/* MOBILE LOGO */}
          <div className="mb-10 flex justify-center lg:hidden">
            <Image
              src="/logo.png"
              alt="SCALE INDIA"
              width={180}
              height={70}
              className="h-auto w-[170px]"
              priority
            />
          </div>

          {/* LOGIN CARD */}
          <div className="rounded-[28px] border border-[#e3e9f0] bg-white p-7 shadow-[0_25px_70px_rgba(20,50,80,0.10)] sm:p-10">

            {/* HEADER */}
            <div>

              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf3fb] text-[#005bac]">
                <Users size={22} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[#14283b]">
                Administrator Login
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#718096]">
                Sign in to access the SCALE INDIA
                Assessment Management Portal.
              </p>

            </div>

            {/* FORM */}
            <div className="mt-8 space-y-5">

              {/* USERNAME */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-[#34495e]">
                  Email or username
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]"
                  />

                  <input
                    value={identifier}
                    onChange={(e) =>
                      setIdentifier(e.target.value)
                    }
                    onKeyDown={(e) =>
                      e.key === "Enter" && submit()
                    }
                    placeholder="Enter your email or username"
                    autoComplete="username"
                    className="h-14 w-full rounded-xl border border-[#dbe3eb] bg-[#f9fbfd] pl-11 pr-4 text-sm text-[#1e293b] outline-none transition placeholder:text-[#a0aec0] focus:border-[#1673b9] focus:bg-white focus:ring-4 focus:ring-[#1673b9]/10"
                  />

                </div>

              </div>

              {/* PASSWORD */}
              <div>

                <label className="mb-2 block text-sm font-semibold text-[#34495e]">
                  Password
                </label>

                <div className="relative">

                  <LockKeyhole
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94a3b8]"
                  />

                  <input
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    value={password}
                    onChange={(e) =>
                      setPassword(e.target.value)
                    }
                    onKeyDown={(e) =>
                      e.key === "Enter" && submit()
                    }
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    className="h-14 w-full rounded-xl border border-[#dbe3eb] bg-[#f9fbfd] pl-11 pr-12 text-sm text-[#1e293b] outline-none transition placeholder:text-[#a0aec0] focus:border-[#1673b9] focus:bg-white focus:ring-4 focus:ring-[#1673b9]/10"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        (prev) => !prev
                      )
                    }
                    aria-label={
                      showPassword
                        ? "Hide password"
                        : "Show password"
                    }
                    className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-[#718096] transition hover:bg-[#edf4fa] hover:text-[#005bac]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>

              </div>

              {/* REMEMBER ME */}
              <div className="flex items-center justify-between">

                <label className="flex cursor-pointer items-center gap-2.5">

                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) =>
                      setRememberMe(
                        e.target.checked
                      )
                    }
                    className="peer sr-only"
                  />

                  <span className="flex h-5 w-5 items-center justify-center rounded-md border border-[#cbd5e1] bg-white transition peer-checked:border-[#005bac] peer-checked:bg-[#005bac]">

                    {rememberMe && (
                      <Check
                        size={13}
                        strokeWidth={3}
                        className="text-white"
                      />
                    )}

                  </span>

                  <span className="text-sm font-medium text-[#526477]">
                    Remember me
                  </span>

                </label>

                <button
                  type="button"
                  onClick={() =>
                    setError(
                      "Please contact your administrator to reset your password."
                    )
                  }
                  className="text-sm font-semibold text-[#005bac] hover:underline"
                >
                  Forgot password?
                </button>

              </div>

              {/* ERROR */}
              {error && (
                <div className="rounded-xl border border-[#f5c8bd] bg-[#fff4f1] px-4 py-3">
                  <p className="text-sm font-medium leading-5 text-[#a72c14]">
                    {error}
                  </p>
                </div>
              )}

              {/* LOGIN */}
              <Button
                className="group mt-2 h-14 w-full rounded-xl bg-[#005bac] text-sm font-semibold shadow-[0_8px_20px_rgba(0,91,172,0.20)] transition hover:bg-[#004b8d]"
                size="lg"
                onClick={submit}
              >
                Sign in to Admin Portal

                <ArrowRight
                  size={18}
                  className="ml-2 transition-transform group-hover:translate-x-1"
                />
              </Button>

            </div>

            {/* ASSESSOR SWITCH */}
            <div className="mt-7 rounded-2xl border border-[#e5edf4] bg-[#f7fafc] p-4">

              <div className="flex items-center justify-between gap-4">

                <div>

                  <p className="text-sm font-semibold text-[#243b53]">
                    Are you an Assessor?
                  </p>

                  <p className="mt-1 text-xs text-[#8493a5]">
                    Use the dedicated assessor portal.
                  </p>

                </div>

                <a
                  href="/assessor/login"
                  className="shrink-0 rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#005bac] shadow-sm ring-1 ring-[#dce6ef] transition hover:bg-[#edf5fb]"
                >
                  Assessor Login
                </a>

              </div>

            </div>

            {/* DEMO ACCOUNTS */}
            <div className="mt-7 border-t border-[#edf1f5] pt-6">

              <div className="mb-3 flex items-center justify-between">

                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9aa8b7]">
                  Demo Access
                </p>

                <span className="rounded-full bg-[#fff5e9] px-2 py-1 text-[10px] font-semibold text-[#d66b00]">
                  Development
                </span>

              </div>

              <div className="space-y-2">

                {DEMO_ACCOUNTS.map(
                  (account) => (
                    <button
                      key={account.id}
                      type="button"
                      onClick={() => {
                        setIdentifier(
                          account.id
                        );
                        setPassword(
                          account.password
                        );
                        setError(null);
                      }}
                      className="group flex w-full items-center justify-between rounded-xl border border-[#e7edf3] bg-white px-4 py-3 text-left transition hover:border-[#b9d5ea] hover:bg-[#f7fbff]"
                    >

                      <div>

                        <p className="text-xs font-bold text-[#334e68]">
                          {account.label}
                        </p>

                        <p className="mt-0.5 font-mono text-[10px] text-[#8b9bad]">
                          {account.id}
                        </p>

                      </div>

                      <ArrowRight
                        size={15}
                        className="text-[#b1bfcc] transition group-hover:translate-x-1 group-hover:text-[#005bac]"
                      />

                    </button>
                  )
                )}

              </div>

            </div>

          </div>

          <p className="mt-6 text-center text-xs text-[#9aa8b7]">
            © {new Date().getFullYear()} Leather Sector Skill Council
            <span className="mx-2">•</span>
            SCALE INDIA
          </p>

        </div>

      </section>

    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-[#f4f7fb]">
          <div className="text-sm text-[#718096]">
            Loading portal...
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}