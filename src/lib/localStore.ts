// Browser-only storage, used when no Supabase project is configured.
const PREFIX = "veridian.local.";
const USER_ID_KEY = `${PREFIX}userId`;

export type LocalTable =
  | "course_inputs"
  | "course_maps"
  | "project_feedback"
  | "student_courses"
  | "student_profiles";

// crypto.randomUUID only exists on HTTPS and localhost, so build a v4 id by hand.
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function getLocalUserId(): string {
  try {
    const existing = localStorage.getItem(USER_ID_KEY);
    if (existing) return existing;
    const id = createId();
    localStorage.setItem(USER_ID_KEY, id);
    return id;
  } catch {
    return "local-user";
  }
}

export function readLocalRows<T>(table: LocalTable): T[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(PREFIX + table) ?? "[]");
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalRows<T>(table: LocalTable, rows: T[]): void {
  try {
    localStorage.setItem(PREFIX + table, JSON.stringify(rows));
  } catch {
    throw new Error("This browser could not save your data. Its storage may be full or turned off.");
  }
}
