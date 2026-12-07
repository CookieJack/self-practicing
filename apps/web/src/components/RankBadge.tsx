import type { Rank } from "@typequest/shared";
import { cn } from "@/lib/utils";

const badgeStyles: Record<Rank, string> = {
  C: "bg-neutral-200 text-ink",
  B: "bg-sky text-ink",
  A: "bg-emerald-300 text-ink",
  S: "bg-amber-300 text-ink",
  SS: "bg-flame text-white",
  SSS: "bg-[linear-gradient(110deg,#ff5a1f_0%,#ffb703_50%,#d8f45b_100%)] text-ink",
};

export const rankTextStyles: Record<Rank, string> = {
  C: "text-muted",
  B: "text-sky-600",
  A: "text-emerald-600",
  S: "text-amber-500",
  SS: "text-flame",
  SSS: "bg-[linear-gradient(110deg,#ff5a1f_0%,#ffb703_45%,#a3d900_100%)] bg-clip-text text-transparent",
};

export function RankBadge({
  rank,
  className,
}: {
  rank: Rank;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex min-w-9 items-center justify-center rounded-lg border-2 border-ink px-1.5 py-0.5 text-sm font-black leading-none",
        badgeStyles[rank],
        className,
      )}
    >
      {rank}
    </span>
  );
}
