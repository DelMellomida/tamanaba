import type { Verdict } from "../types";

const VERDICT_STYLES: Record<
  Verdict,
  { bg: string; text: string; ring: string }
> = {
  Sulit: {
    bg: "bg-emerald-600",
    text: "text-white",
    ring: "ring-emerald-200",
  },
  Fair: {
    bg: "bg-blue-600",
    text: "text-white",
    ring: "ring-blue-200",
  },
  Overpriced: {
    bg: "bg-orange-500",
    text: "text-white",
    ring: "ring-orange-200",
  },
  "Red Flag": {
    bg: "bg-red-600",
    text: "text-white",
    ring: "ring-red-200",
  },
};

interface VerdictBadgeProps {
  verdict: Verdict;
}

export function VerdictBadge({ verdict }: VerdictBadgeProps) {
  const style = VERDICT_STYLES[verdict];

  return (
    <div
      className={`inline-flex items-center justify-center rounded-2xl px-8 py-4 text-2xl font-bold tracking-wide shadow-lg ring-4 sm:text-3xl ${style.bg} ${style.text} ${style.ring}`}
      role="status"
      aria-label={`Verdict: ${verdict}`}
    >
      {verdict}
    </div>
  );
}
