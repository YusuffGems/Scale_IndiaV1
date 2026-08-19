"use client";

import { useRouter } from "next/navigation";
import { Bell, LogOut, Menu, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { useUiStore } from "@/store/uiStore";
import { initials } from "@/lib/utils/format";
import { NotificationPanel } from "./NotificationPanel";
import { LanguageSwitch } from "./LanguageSwitch";

export function Topbar() {
  const router = useRouter();
  const { user, signOut } = useAuthStore();
  const { toggleSidebar, theme, toggleTheme } = useUiStore();
  const [showNotifications, setShowNotifications] = useState(false);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface/85 px-4 backdrop-blur dark:border-ink-700 dark:bg-ink-900/85">
      <button onClick={toggleSidebar} className="rounded-lg p-2 text-ink-500 hover:bg-canvas lg:hidden" aria-label="Open menu">
        <Menu size={18} />
      </button>

      <div className="hidden flex-1 sm:block">
        <p className="font-display text-sm font-semibold text-ink-900 dark:text-white">
          SCALE INDIA · Leather Sector Skill Council
        </p>
        <p className="text-[11px] text-ink-500 dark:text-ink-300">Assessment Management Portal</p>
      </div>
      <div className="flex-1 sm:hidden" />

      <LanguageSwitch />

      <button onClick={toggleTheme} className="rounded-lg p-2 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700" aria-label="Switch theme">
        {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
      </button>

      <div className="relative">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="rounded-lg p-2 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>
        {showNotifications ? <NotificationPanel onClose={() => setShowNotifications(false)} /> : null}
      </div>

      <div className="flex items-center gap-2 border-l border-line pl-3 dark:border-ink-700">
        <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-blue text-xs font-bold text-white">
          {initials(`${user?.firstName ?? ""} ${user?.lastName ?? ""}`)}
        </div>
        <div className="hidden text-xs md:block">
          <p className="font-semibold text-ink-900 dark:text-white">{user?.firstName} {user?.lastName}</p>
          <p className="text-ink-500 dark:text-ink-300">{user?.role.replace("_", " ")}</p>
        </div>
        <button
          onClick={() => {
            signOut();
            router.push("/login");
          }}
          className="rounded-lg p-2 text-ink-500 hover:bg-canvas dark:hover:bg-ink-700"
          aria-label="Sign out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
