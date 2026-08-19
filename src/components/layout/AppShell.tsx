"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { ensureSeeded } from "@/lib/db/seed";
import { SESSION_MINUTES } from "@/lib/auth/session";

export function AppShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, ready, restore, keepAlive, signOut } = useAuthStore();
  const setTheme = useUiStore((s) => s.setTheme);

  useEffect(() => {
    ensureSeeded();
    const saved = (window.localStorage.getItem("si.theme") as "light" | "dark") ?? "light";
    setTheme(saved);
    restore();
  }, [restore, setTheme]);

  useEffect(() => {
    if (ready && !user) router.replace("/login");
    else if (ready && user?.role === "ASSESSOR") router.replace("/assessor");
  }, [ready, user, router]);

  // Idle sessions expire; any interaction extends the window.
  useEffect(() => {
    const events = ["click", "keydown", "scroll"];
    const handler = () => keepAlive();
    events.forEach((event) => window.addEventListener(event, handler));
    const timer = setInterval(() => {
      const expiry = Number(window.localStorage.getItem("si.session.expiry") ?? 0);
      if (expiry && Date.now() > expiry) {
        signOut();
        router.replace("/login?expired=1");
      }
    }, 30_000);
    return () => {
      events.forEach((event) => window.removeEventListener(event, handler));
      clearInterval(timer);
    };
  }, [keepAlive, signOut, router]);

  if (!ready || !user || user.role === "ASSESSOR") {
    return (
      <div className="grid min-h-screen place-items-center bg-canvas text-sm text-ink-500">
        Loading your workspace…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-canvas dark:bg-[#0a1120]">
      <Sidebar />
      <div className="lg:pl-64">
        <Topbar />
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">{children}</main>
        <footer className="px-6 pb-6 text-center text-[11px] text-ink-300">
          Session ends after {SESSION_MINUTES} minutes of inactivity.
        </footer>
      </div>
    </div>
  );
}
