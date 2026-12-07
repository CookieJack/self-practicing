import { cn } from "@/lib/utils";

interface ProgressSegmentsProps {
  total: number;
  completed: number;
  accentClassName: string;
  className?: string;
}

export function ProgressSegments({
  total,
  completed,
  accentClassName,
  className,
}: ProgressSegmentsProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.max(0, Math.min(completed, safeTotal));

  return (
    <div
      className={cn("flex gap-1.5", className)}
      role="img"
      aria-label={`已完成 ${safeCompleted} / ${safeTotal} 关`}
    >
      {Array.from({ length: safeTotal }, (_, index) => (
        <span
          key={index}
          className={cn(
            "h-2.5 flex-1 rounded-full border border-ink/15 transition-colors",
            index < safeCompleted ? accentClassName : "bg-ink/[0.06]",
          )}
        />
      ))}
    </div>
  );
}
