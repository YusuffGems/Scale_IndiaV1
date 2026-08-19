import type { BaseEntity } from "@/types";
import { localDriver, type DataDriver } from "./driver";
import { uid } from "@/lib/utils/id";

export type NewRecord<T extends BaseEntity> = Omit<T, "id" | "createdAt" | "updatedAt">;

/** Generic CRUD store. One instance per collection - no per-module duplication. */
export class Repository<T extends BaseEntity> {
  constructor(
    private readonly key: string,
    private readonly prefix: string,
    private readonly driver: DataDriver = localDriver,
  ) {}

  all(): T[] {
    return this.driver.read<T>(this.key);
  }

  find(id: string): T | undefined {
    return this.all().find((row) => row.id === id);
  }

  where(predicate: (row: T) => boolean): T[] {
    return this.all().filter(predicate);
  }

  create(input: NewRecord<T>, actor = "system"): T {
    const now = new Date().toISOString();
    const row = { ...input, id: uid(this.prefix), createdAt: now, updatedAt: now, createdBy: actor } as unknown as T;
    this.driver.write(this.key, [row, ...this.all()]);
    return row;
  }

  createMany(inputs: NewRecord<T>[], actor = "system"): T[] {
    return inputs.map((input) => this.create(input, actor));
  }

  update(id: string, patch: Partial<T>, actor = "system"): T | undefined {
    const rows = this.all();
    const index = rows.findIndex((row) => row.id === id);
    if (index < 0) return undefined;
    const next = { ...rows[index], ...patch, updatedAt: new Date().toISOString(), updatedBy: actor };
    rows[index] = next;
    this.driver.write(this.key, rows);
    return next;
  }

  remove(id: string): void {
    this.driver.write(this.key, this.all().filter((row) => row.id !== id));
  }

  removeMany(ids: string[]): void {
    const set = new Set(ids);
    this.driver.write(this.key, this.all().filter((row) => !set.has(row.id)));
  }

  replaceAll(rows: T[]): void {
    this.driver.write(this.key, rows);
  }
}
