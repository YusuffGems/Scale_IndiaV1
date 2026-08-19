import type { User } from "@/types";

const SESSION_KEY = "si.session";
const TIMEOUT_KEY = "si.session.expiry";
export const SESSION_MINUTES = 45;

export function saveSession(user: User): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  touchSession();
}

export function touchSession(): void {
  if (typeof window === "undefined") return;
  const expiry = Date.now() + SESSION_MINUTES * 60_000;
  window.localStorage.setItem(TIMEOUT_KEY, String(expiry));
}

export function loadSession(): User | null {
  if (typeof window === "undefined") return null;
  const expiry = Number(window.localStorage.getItem(TIMEOUT_KEY) ?? 0);
  if (expiry && Date.now() > expiry) {
    clearSession();
    return null;
  }
  const raw = window.localStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as User) : null;
}

export function clearSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem(TIMEOUT_KEY);
}

export function deviceFingerprint(): string {
  if (typeof navigator === "undefined") return "server";
  return `${navigator.platform ?? "web"} · ${navigator.userAgent.split(")")[0]?.split("(")[1] ?? "browser"}`;
}
