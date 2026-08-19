import { repo } from "./repositories";
import type { AppNotification } from "@/types";

export const NOTIFICATION_EVENTS = [
  "Assessment Scheduled", "Assessment Started", "Assessment Completed", "Assessment Locked",
  "Document Pending", "Attendance Pending", "Question Paper Updated", "QP Updated", "NOS Updated",
] as const;

export type NotificationEvent = (typeof NOTIFICATION_EVENTS)[number];

export function notify(event: NotificationEvent, body: string, kind: AppNotification["kind"] = "info", link?: string): void {
  repo.notifications.create({ title: event, body, kind, read: false, link });
}

export function listNotifications(): AppNotification[] {
  return repo.notifications.all();
}

export function markAllRead(): void {
  repo.notifications.replaceAll(repo.notifications.all().map((n) => ({ ...n, read: true })));
}
