export type ID = string;

export type Status = "Active" | "Inactive" | "Draft" | "Archived";

export interface AuditStamp {
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
}

export interface BaseEntity extends AuditStamp {
  id: ID;
}

export interface Page<T> {
  rows: T[];
  total: number;
}

export interface GeoStamp {
  latitude: number | null;
  longitude: number | null;
  accuracy?: number | null;
  capturedAt: string;
  device?: string;
}
