"use client";

import { listNotifications, markAllRead } from "@/lib/services/notification.service";
import { useCollection, useRefresh } from "@/hooks/useCollection";
import { prettyDateTime } from "@/lib/utils/date";
import type { AppNotification } from "@/types";

const DOT: Record<AppNotification["kind"], string> = {
  info: "bg-brand-blue",
  success: "bg-brand-green",
  warning: "bg-brand-orange",
  danger: "bg-brand-red",
};

export function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { rows } = useCollection<AppNotification>(() => listNotifications());
  const refresh = useRefresh();

  return (
    <>
      <div className="fixed inset-0 z-10" onClick={onClose} />
      <div className="absolute right-0 z-20 mt-2 w-80 overflow-hidden rounded-2xl border border-line bg-surface shadow-pop dark:border-ink-700 dark:bg-ink-900">
        <div className="flex items-center justify-between border-b border-line px-4 py-3 dark:border-ink-700">
          <p className="text-sm font-semibold text-ink-900 dark:text-white">Notifications</p>
          <button
            onClick={() => {
              markAllRead();
              refresh();
            }}
            className="text-xs text-brand-blue hover:underline"
          >
            Mark all read
          </button>
        </div>
        <div className="max-h-80 overflow-y-auto">
          {rows.length === 0 ? (
            <p className="px-4 py-8 text-center text-xs text-ink-500">Nothing new. Scheduling and assessment events land here.</p>
          ) : (
            rows.slice(0, 30).map((item) => (
              <div key={item.id} className="flex gap-2.5 border-b border-line px-4 py-3 last:border-0 dark:border-ink-700">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${DOT[item.kind]}`} />
                <div>
                  <p className="text-xs font-semibold text-ink-900 dark:text-white">{item.title}</p>
                  <p className="text-xs text-ink-500 dark:text-ink-300">{item.body}</p>
                  <p className="mt-0.5 text-[10px] text-ink-300">{prettyDateTime(item.createdAt)}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </>
  );
}
