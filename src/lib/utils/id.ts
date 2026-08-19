/** Short, collision-safe identifiers for locally created records. */
export function uid(prefix = "id"): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}

/** Assessment / batch keys follow LSSC-YYYYMMDD-XXXXX. */
export function assessmentKey(date: Date = new Date()): string {
  const safe = Number.isNaN(date.getTime()) ? new Date() : date;
  const stamp = safe.toISOString().slice(0, 10).replace(/-/g, "");
  const seq = Math.floor(10000 + Math.random() * 89999);
  return `LSSC-${stamp}-${seq}`;
}

