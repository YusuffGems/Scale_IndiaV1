/**
 * Persistence boundary. The UI never touches storage directly - it goes
 * through services -> repository -> driver. Replace this file with a REST or
 * Supabase driver and nothing above it has to change.
 */
export interface DataDriver {
  read<T>(key: string): T[];
  write<T>(key: string, rows: T[]): void;
  readOne<T>(key: string): T | null;
  writeOne<T>(key: string, value: T): void;
}

const memory = new Map<string, string>();

function backing(): Pick<Storage, "getItem" | "setItem"> {
  if (typeof window !== "undefined" && window.localStorage) return window.localStorage;
  return {
    getItem: (k: string) => memory.get(k) ?? null,
    setItem: (k: string, v: string) => void memory.set(k, v),
  };
}

export const localDriver: DataDriver = {
  read<T>(key: string): T[] {
    const raw = backing().getItem(key);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as T[]) : [];
    } catch {
      return [];
    }
  },
  write<T>(key: string, rows: T[]): void {
    backing().setItem(key, JSON.stringify(rows));
  },
  readOne<T>(key: string): T | null {
    const raw = backing().getItem(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  writeOne<T>(key: string, value: T): void {
    backing().setItem(key, JSON.stringify(value));
  },
};
