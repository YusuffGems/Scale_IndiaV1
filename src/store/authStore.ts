"use client";

import { create } from "zustand";
import type { User } from "@/types";
import { clearSession, loadSession, saveSession, touchSession } from "@/lib/auth/session";
import { repo } from "@/lib/services/repositories";
import { recordAudit } from "@/lib/services/audit.service";

interface AuthState {
  user: User | null;
  ready: boolean;
  restore: () => void;
  signIn: (identifier: string, password: string) => { ok: boolean; message?: string };
  signOut: () => void;
  keepAlive: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  ready: false,
  restore: () => set({ user: loadSession(), ready: true }),
  signIn: (identifier, password) => {
    const id = identifier.trim().toLowerCase();
    const user = repo.users
      .all()
      .find((u) => [u.email.toLowerCase(), u.username.toLowerCase(), u.assessorCode?.toLowerCase()].includes(id));
    if (!user) return { ok: false, message: "No account matches that email, username or assessor code." };
    if (user.password !== password) return { ok: false, message: "That password does not match our records." };
    if (user.status !== "Active") return { ok: false, message: "This account is inactive. Contact the super admin." };
    const signedIn = repo.users.update(user.id, { lastLoginAt: new Date().toISOString() }) ?? user;
    saveSession(signedIn);
    set({ user: signedIn });
    recordAudit({ actor: signedIn, action: "Signed in", module: "auth", detail: `${signedIn.role} session started` });
    return { ok: true };
  },
  signOut: () => {
    recordAudit({ actor: get().user, action: "Signed out", module: "auth", detail: "Session ended" });
    clearSession();
    set({ user: null });
  },
  keepAlive: () => touchSession(),
}));
