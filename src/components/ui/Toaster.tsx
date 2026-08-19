"use client";

import { useToastStore } from "@/store/toastStore";
import { cn } from "@/lib/utils/cn";

const TONES = {
  success: "border-brand-green bg-white text-ink-900",
  error: "border-brand-red bg-white text-ink-900",
  info: "border-brand-blue bg-white text-ink-900",
};

export function Toaster() {
  const { toasts, dismiss } = useToastStore();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-full max-w-sm flex-col gap-2">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => dismiss(toast.id)}
          className={cn(
            "pointer-events-auto animate-fade-up rounded-xl border-l-4 px-4 py-3 text-left text-sm shadow-pop dark:bg-ink-900 dark:text-white",
            TONES[toast.tone],
          )}
        >
          {toast.message}
        </button>
      ))}
    </div>
  );
}
