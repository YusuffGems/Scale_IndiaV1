"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg" | "icon";

const VARIANTS: Record<Variant, string> = {
  primary: "bg-brand-blue text-white hover:bg-brand-blueDark focus-visible:outline-brand-blue",
  secondary: "bg-brand-blueSoft text-brand-blueDark hover:bg-[#d7e8f6] dark:bg-ink-700 dark:text-white",
  ghost: "text-ink-700 hover:bg-canvas dark:text-ink-100 dark:hover:bg-ink-700/40",
  danger: "bg-brand-red text-white hover:bg-[#d63f21]",
  outline: "border border-line bg-surface text-ink-700 hover:border-brand-blue hover:text-brand-blue dark:bg-transparent dark:text-ink-100",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-xs",
  md: "h-10 px-4 text-sm",
  lg: "h-11 px-6 text-sm",
  icon: "h-9 w-9",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => (
    <button
      ref={ref}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
        "disabled:pointer-events-none disabled:opacity-50",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...props}
    />
  ),
);
Button.displayName = "Button";
