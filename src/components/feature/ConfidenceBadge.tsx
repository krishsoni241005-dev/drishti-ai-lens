import type { Confidence } from "@/utils/json";

const LABEL: Record<Confidence, string> = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

const STYLE: Record<Confidence, string> = {
  high: "bg-primary/15 text-primary border-primary/40",
  medium: "bg-amber-500/15 text-amber-700 border-amber-600/40 dark:text-amber-300",
  low: "bg-destructive/15 text-destructive border-destructive/40",
};

export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-semibold ${STYLE[confidence]}`}
    >
      {LABEL[confidence]}
    </span>
  );
}
