/**
 * Feedback + usage analytics stored on this device only.
 *
 * Drishti AI has no accounts, so nothing is sent to a server here. Both calls
 * are best-effort: a failure must never block the user from continuing.
 */
const FEEDBACK_KEY = "drishti.feedback.v1";
const USAGE_KEY = "drishti.usage.v1";
const MAX_ENTRIES = 100;

export type FeedbackEntry = {
  id: string;
  feature: string;
  helpful: boolean;
  comment: string | null;
  confidence: string | null;
  createdAt: string;
};

export type UsageEntry = {
  id: string;
  feature: string;
  success: boolean;
  confidence: string | null;
  createdAt: string;
};

function sanitize(text: string): string {
  return text.replace(/[<>]/g, "").trim().slice(0, 500);
}

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, entries: T[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    /* storage full or unavailable — never break the experience */
  }
}

function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export const analyticsService = {
  recordUsage(feature: string, success: boolean, confidence?: string) {
    const entry: UsageEntry = {
      id: newId(),
      feature,
      success,
      confidence: confidence ?? null,
      createdAt: new Date().toISOString(),
    };
    write(USAGE_KEY, [entry, ...read<UsageEntry>(USAGE_KEY)]);
  },

  listUsage(): UsageEntry[] {
    return read<UsageEntry>(USAGE_KEY);
  },

  sendFeedback(input: {
    feature: string;
    helpful: boolean;
    comment?: string;
    confidence?: string;
  }): boolean {
    try {
      const entry: FeedbackEntry = {
        id: newId(),
        feature: input.feature,
        helpful: input.helpful,
        comment: input.comment ? sanitize(input.comment) : null,
        confidence: input.confidence ?? null,
        createdAt: new Date().toISOString(),
      };
      write(FEEDBACK_KEY, [entry, ...read<FeedbackEntry>(FEEDBACK_KEY)]);
      return true;
    } catch {
      return false;
    }
  },

  listFeedback(): FeedbackEntry[] {
    return read<FeedbackEntry>(FEEDBACK_KEY);
  },
};
