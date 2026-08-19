"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { NAVIGATION, SECTION_ORDER, type NavItem } from "./navigation";
import { Logo } from "./Logo";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { canAny } from "@/lib/auth/rbac";
import { cn } from "@/lib/utils/cn";

export function Sidebar() {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);
  const { sidebarOpen, toggleSidebar } = useUiStore();

  const items = NAVIGATION.filter((item) => canAny(user, item.module));

  const grouped = SECTION_ORDER.map((section) => ({
    section,
    items: items.filter((item) => item.section === section),
  })).filter((group) => group.items.length);

  return (
    <>
      {sidebarOpen ? <div className="fixed inset-0 z-30 bg-ink-900/40 lg:hidden" onClick={toggleSidebar} /> : null}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-surface transition-transform dark:border-ink-700 dark:bg-ink-900",
          "lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-line px-4 dark:border-ink-700">
          <Link href="/dashboard" className="flex items-center gap-2">
            <Logo />
          </Link>
          <button onClick={toggleSidebar} className="rounded-lg p-1.5 text-ink-500 lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          {grouped.map((group) => (
            <div key={group.section} className="mb-4">
              <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-ink-300">{group.section}</p>
              {group.items.map((item) => (
                <SidebarLink key={item.href} item={item} active={isActive(pathname, item.href)} />
              ))}
            </div>
          ))}
        </nav>

        <div className="border-t border-line px-4 py-3 text-[11px] text-ink-300 dark:border-ink-700">
          Assessment Management Portal · v1.0
        </div>
      </aside>
    </>
  );
}

function isActive(pathname: string, href: string): boolean {
  const base = href.split("?")[0];
  if (base === "/dashboard" || base === "/assessor") return pathname === base;
  return pathname.startsWith(base);
}

function SidebarLink({ item, active }: { item: NavItem; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={cn(
        "mb-0.5 flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors",
        active
          ? "bg-brand-blueSoft font-semibold text-brand-blueDark dark:bg-ink-700 dark:text-white"
          : "text-ink-700 hover:bg-canvas dark:text-ink-300 dark:hover:bg-ink-700/40",
      )}
    >
      <Icon size={16} className={active ? "text-brand-blue" : "text-ink-300"} />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}
