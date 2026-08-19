import { repo } from "./repositories";
import { deviceFingerprint } from "@/lib/auth/session";
import type { User } from "@/types";

interface AuditInput {
  actor: User | null;
  action: string;
  module: string;
  detail: string;
  entityId?: string;
}

/** Every write path in the portal funnels through this so the trail stays complete. */
export function recordAudit({ actor, action, module, detail, entityId }: AuditInput): void {
  repo.auditLogs.create({
    actor: actor ? `${actor.firstName} ${actor.lastName}` : "System",
    role: actor?.role ?? "SYSTEM",
    action,
    module,
    entityId,
    detail,
    ip: "127.0.0.1",
    device: deviceFingerprint(),
  });
}

export function listAudit() {
  return repo.auditLogs.all();
}
