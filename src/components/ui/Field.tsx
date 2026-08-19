"use client";

import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const CONTROL =
  "w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink-900 placeholder:text-ink-300 " +
  "focus:border-brand-blue focus:outline-none focus:ring-2 focus:ring-brand-blue/20 " +
  "disabled:bg-canvas dark:bg-ink-900 dark:text-ink-100 dark:border-ink-700";

export function Label({ children, required }: { children: ReactNode; required?: boolean }) {
  return (
    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-500 dark:text-ink-300">
      {children}
      {required ? <em className="not-italic text-brand-red"> *</em> : null}
    </span>
  );
}

export function FieldError({ children }: { children?: string }) {
  if (!children) return null;
  return <span className="mt-1 block text-xs text-brand-red">{children}</span>;
}

interface Wrap {
  label?: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
}

export function Input({ label, required, error, hint, className, ...props }: Wrap & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn("block", className)}>
      {label ? <Label required={required}>{label}</Label> : null}
      <input className={cn(CONTROL, error && "border-brand-red")} {...props} />
      {hint && !error ? <span className="mt-1 block text-xs text-ink-300">{hint}</span> : null}
      <FieldError>{error}</FieldError>
    </label>
  );
}

export function Textarea({ label, required, error, className, ...props }: Wrap & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className={cn("block", className)}>
      {label ? <Label required={required}>{label}</Label> : null}
      <textarea className={cn(CONTROL, "min-h-[88px]", error && "border-brand-red")} {...props} />
      <FieldError>{error}</FieldError>
    </label>
  );
}

interface SelectProps extends Wrap, SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string; label: string }[];
  placeholder?: string;
}

export function Select({ label, required, error, options, placeholder, className, ...props }: SelectProps) {
  return (
    <label className={cn("block", className)}>
      {label ? <Label required={required}>{label}</Label> : null}
      <select className={cn(CONTROL, error && "border-brand-red")} {...props}>
        {placeholder ? <option value="">{placeholder}</option> : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <FieldError>{error}</FieldError>
    </label>
  );
}

export function Checkbox({ label, className, ...props }: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={cn("flex cursor-pointer items-center gap-2 text-sm text-ink-700 dark:text-ink-100", className)}>
      <input type="checkbox" className="h-4 w-4 rounded border-line text-brand-blue focus:ring-brand-blue" {...props} />
      {label}
    </label>
  );
}
