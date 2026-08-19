"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { ensureSeeded } from "@/lib/db/seed";

/** Only a signed-in assessor may reach these screens. */
export function AssessorGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { user, ready, restore } = useAuthStore();
  const setTheme = useUiStore((s) => s.setTheme);

  useEffect(() => {
    ensureSeeded();
    setTheme((window.localStorage.getItem("si.theme") as "light" | "dark") ?? "light");
    restore();
  }, [restore, setTheme]);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/assessor/login");
    else if (user.role !== "ASSESSOR") router.replace("/dashboard");
  }, [ready, user, router]);

  if (!ready || !user || user.role !== "ASSESSOR") {
    return <div className="grid min-h-screen place-items-center bg-canvas text-sm text-ink-500">Loading…</div>;
  }
  return <>{children}</>;
}
