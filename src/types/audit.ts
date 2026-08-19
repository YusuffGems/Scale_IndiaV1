import type { BaseEntity } from "./common";

export interface AuditLog extends BaseEntity {
  actor: string;
  role: string;
  action: string;
  module: string;
  entityId?: string;
  detail: string;
  ip: string;
  device: string;
}

export interface AppNotification extends BaseEntity {
  title: string;
  body: string;
  kind: "info" | "success" | "warning" | "danger";
  read: boolean;
  link?: string;
}
