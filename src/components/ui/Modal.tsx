"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils/cn";

interface ModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  width?: "sm" | "md" | "lg" | "xl";
}

const WIDTHS = { sm: "max-w-md", md: "max-w-2xl", lg: "max-w-4xl", xl: "max-w-6xl" };

export function Modal({ open, title, subtitle, onClose, children, footer, width = "md" }: ModalProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-ink-900/45 p-4 backdrop-blur-sm">
      <div className={cn("my-8 w-full rounded-2xl bg-surface shadow-pop dark:bg-ink-900", WIDTHS[width])} role="dialog" aria-modal="true">
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4 dark:border-ink-700">
          <div>
            <h2 className="font-display text-lg font-semibold text-ink-900 dark:text-white">{title}</h2>
            {subtitle ? <p className="mt-0.5 text-xs text-ink-500 dark:text-ink-300">{subtitle}</p> : null}
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700">
            <X size={18} />
          </button>
        </header>
        <div className="px-6 py-5">{children}</div>
        {footer ? <footer className="flex justify-end gap-2 border-t border-line px-6 py-4 dark:border-ink-700">{footer}</footer> : null}
      </div>
    </div>
  );
}
