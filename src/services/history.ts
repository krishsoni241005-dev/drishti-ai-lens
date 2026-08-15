/**
 * Session history — device-local only. Stores the latest 10 AI results as
 * text/metadata. Captured images are never persisted.
 */
import type { Confidence } from "@/utils/json";

export type HistoryEntry = {
  id: string;
  feature: string;
  featureKey: string;
  createdAt: string;
  spokenText: string;
  details?: string;
  confidence: Confidence;
};

const KEY = "drishti.history.v1";
const LIMIT = 10;

function read(): HistoryEntry[] {
  if (typeof localStorage === "undefined") return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]") as HistoryEntry[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries.slice(0, LIMIT)));
  } catch {
    /* storage full or unavailable — history is a convenience, never a blocker */
  }
}

export const historyService = {
  list: read,
  add(entry: Omit<HistoryEntry, "id" | "createdAt">): HistoryEntry {
    const full: HistoryEntry = {
      ...entry,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    };
    write([full, ...read()]);
    return full;
  },
  remove(id: string) {
    write(read().filter((entry) => entry.id !== id));
  },
  clear() {
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  },
};
