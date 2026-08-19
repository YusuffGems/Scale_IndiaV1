import type { Role, User } from "@/types";
import { allPermissions, modulePermissions, type Action } from "./permissions";

/** Baseline grants per role. Individual users can be narrowed further. */
export const ROLE_DEFAULTS: Record<Role, string[]> = {
  SUPER_ADMIN: allPermissions(),
  ADMIN: [
    ...modulePermissions("dashboard"),
    ...modulePermissions("qp"),
    ...modulePermissions("nos"),
    ...modulePermissions("question-paper"),
    ...modulePermissions("question-bank"),
    ...modulePermissions("blueprint"),
    ...modulePermissions("assessor"),
    ...modulePermissions("candidate"),
    ...modulePermissions("batch"),
    ...modulePermissions("attendance"),
    ...modulePermissions("document"),
    ...modulePermissions("result"),
    ...modulePermissions("report"),
  ],
  ASSESSOR: ["dashboard:view", "assessment:view", "assessment:create", "assessment:edit", "batch:view", "attendance:view", "attendance:edit", "document:view", "document:create", "result:view"],
};

export function can(user: User | null, moduleKey: string, action: Action = "view"): boolean {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return user.permissions.includes(`${moduleKey}:${action}`);
}

export function canAny(user: User | null, moduleKey: string): boolean {
  if (!user) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return user.permissions.some((p) => p.startsWith(`${moduleKey}:`));
}

/** Assessors only ever see the qualification packs assigned to them. */
export function visibleQpIds(user: User | null, everyQpId: string[]): string[] {
  if (!user) return [];
  if (user.role !== "ASSESSOR" || user.allowAllQps) return everyQpId;
  return user.qpIds;
}
