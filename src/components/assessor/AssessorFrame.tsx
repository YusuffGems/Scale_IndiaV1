"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { ChevronLeft, LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { useAuthStore } from "@/store/authStore";

interface Props {
  title: string;
  subtitle?: string;
  back?: string;
  children: ReactNode;
  footer?: ReactNode;
}

/** Mobile-first chrome for the assessor. Deliberately not an admin dashboard. */
export function AssessorFrame({ title, subtitle, back, children, footer }: Props) {
  const router = useRouter();
  const { user, signOut } = useAuthStore();

  return (
    <div className="min-h-screen bg-canvas pb-28 dark:bg-[#0a1120]">
      <header className="sticky top-0 z-30 border-b border-line bg-surface/95 backdrop-blur dark:border-ink-700 dark:bg-ink-900/95">
        <div className="mx-auto flex max-w-xl items-center gap-3 px-4 py-3">
          {back ? (
            <button onClick={() => router.push(back)} aria-label="Back" className="rounded-lg p-1.5 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700">
              <ChevronLeft size={20} />
            </button>
          ) : (
            <Image src="/logo.png" alt="SCALE INDIA" width={92} height={36} className="h-7 w-auto" priority />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-display text-base font-bold text-ink-900 dark:text-white">{title}</p>
            {subtitle ? <p className="truncate text-[11px] text-ink-500">{subtitle}</p> : null}
          </div>
          <button
            onClick={() => { signOut(); router.replace("/assessor/login"); }}
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700"
          >
            <LogOut size={18} />
          </button>
        </div>
        {user ? (
          <p className="mx-auto max-w-xl px-4 pb-2 text-[11px] text-ink-500">
            {user.firstName} {user.lastName} · {user.assessorCode}
          </p>
        ) : null}
      </header>

      <main className="mx-auto max-w-xl px-4 py-4">{children}</main>

      {footer ? (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 p-3 backdrop-blur dark:border-ink-700 dark:bg-ink-900/95">
          <div className="mx-auto max-w-xl">{footer}</div>
        </div>
      ) : null}
    </div>
  );
}
