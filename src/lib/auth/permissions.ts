/**
 * Permission catalogue. A permission is `module:action`. Admin user creation
 * screens render straight from this list, so adding a module here is enough
 * to expose it in the access matrix.
 */
export const ACTIONS = ["view", "create", "edit", "delete", "export", "approve"] as const;
export type Action = (typeof ACTIONS)[number];

export interface PermissionModule {
  key: string;
  label: string;
  group: string;
  actions: Action[];
}

export const PERMISSION_MODULES: PermissionModule[] = [
  { key: "dashboard", label: "Dashboard", group: "Overview", actions: ["view"] },
  { key: "qp", label: "Qualification Packs", group: "Catalogue", actions: ["view", "create", "edit", "delete", "export"] },
  { key: "nos", label: "National Occupational Standards", group: "Catalogue", actions: ["view", "create", "edit", "delete", "export"] },
  { key: "question-paper", label: "Question Papers", group: "Catalogue", actions: ["view", "create", "edit", "delete", "export", "approve"] },
  { key: "question-bank", label: "Question Banks", group: "Catalogue", actions: ["view", "create", "edit", "delete", "export", "approve"] },
  { key: "blueprint", label: "Assessment Blueprints", group: "Catalogue", actions: ["view", "create", "edit", "delete"] },
  { key: "assessor", label: "Assessors", group: "People", actions: ["view", "create", "edit", "delete", "export"] },
  { key: "user", label: "Users & Access", group: "People", actions: ["view", "create", "edit", "delete"] },
  { key: "candidate", label: "Candidates & Bulk Upload", group: "Operations", actions: ["view", "create", "edit", "delete", "export"] },
  { key: "batch", label: "Batches & Scheduling", group: "Operations", actions: ["view", "create", "edit", "delete", "export"] },
  { key: "attendance", label: "Attendance", group: "Operations", actions: ["view", "edit", "export"] },
  { key: "document", label: "Document Verification", group: "Operations", actions: ["view", "create", "edit", "delete", "approve"] },
  { key: "assessment", label: "Assessment Delivery", group: "Operations", actions: ["view", "create", "edit", "approve"] },
  { key: "result", label: "Results", group: "Operations", actions: ["view", "edit", "export", "approve"] },
  { key: "report", label: "Reports", group: "Insights", actions: ["view", "export"] },
  { key: "audit", label: "Audit Logs", group: "Insights", actions: ["view", "export"] },
  { key: "settings", label: "Settings", group: "System", actions: ["view", "edit"] },
];

export function permissionId(moduleKey: string, action: Action): string {
  return `${moduleKey}:${action}`;
}

export function allPermissions(): string[] {
  return PERMISSION_MODULES.flatMap((m) => m.actions.map((a) => permissionId(m.key, a)));
}

export function modulePermissions(moduleKey: string): string[] {
  const found = PERMISSION_MODULES.find((m) => m.key === moduleKey);
  return found ? found.actions.map((a) => permissionId(moduleKey, a)) : [];
}
