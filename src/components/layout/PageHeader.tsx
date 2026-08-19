"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

interface Crumb {
  label: string;
  href?: string;
}

export function PageHeader({ title, description, crumbs = [], actions }: {
  title: string;
  description?: string;
  crumbs?: Crumb[];
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6">
      <nav className="mb-2 flex flex-wrap items-center gap-1 text-[11px] text-ink-500 dark:text-ink-300" aria-label="Breadcrumb">
        <Link href="/dashboard" className="hover:text-brand-blue">Home</Link>
        {crumbs.map((crumb) => (
          <span key={crumb.label} className="flex items-center gap-1">
            <ChevronRight size={12} className="text-ink-300" />
            {crumb.href ? <Link href={crumb.href} className="hover:text-brand-blue">{crumb.label}</Link> : <span>{crumb.label}</span>}
          </span>
        ))}
      </nav>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-ink-900 dark:text-white">{title}</h1>
          {description ? <p className="mt-1 max-w-2xl text-sm text-ink-500 dark:text-ink-300">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
    </div>
  );
}
