import type { CoursePackSummary } from "@typequest/shared";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import type { PackProgress } from "@/features/progress/progress";
import {
  getPackCtaLabel,
  packThemes,
} from "@/features/courses/pack-theme";
import { ProgressSegments } from "@/features/courses/ProgressSegments";
import { Badge } from "./ui/badge";
import { RankBadge } from "./RankBadge";

export function PackCard({
  pack,
  progress,
  index,
}: {
  pack: CoursePackSummary;
  progress: PackProgress;
  index: number;
}) {
  const theme = packThemes[pack.theme];
  const packNumber = String(index + 1).padStart(2, "0");
  const ctaLabel = getPackCtaLabel(progress.completed, pack.levelCount);

  return (
    <Link
      to={`/packs/${pack.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-card border-2 border-ink bg-white shadow-hard transition duration-150 hover:-translate-y-1 hover:shadow-[6px_6px_0_0_#17181c]"
    >
      <div
        className={`relative h-44 overflow-hidden border-b-2 border-ink p-4 ${theme.cover}`}
      >
        <div className="relative z-10 flex items-start justify-between">
          <span
            className={`font-mono text-[10px] font-black tracking-[0.18em] ${theme.coverText}`}
          >
            PACK {packNumber}
          </span>
          <Badge tone="ink" className="text-[10px]">
            {pack.difficulty}
          </Badge>
        </div>

        <span className="absolute right-5 top-12 z-10 text-6xl leading-none transition duration-200 group-hover:-rotate-6 group-hover:scale-110">
          {pack.emoji}
        </span>

        <span
          className="absolute -bottom-8 -right-2 select-none text-[7.5rem] font-black leading-none text-ink/10"
          aria-hidden
        >
          {packNumber}
        </span>

        <div className="absolute bottom-3 left-4 z-10 flex items-center gap-2 font-mono text-[9px] font-black tracking-[0.14em]">
          <span
            className={`size-2 rounded-full border border-ink ${theme.accent}`}
          />
          <span className={theme.coverText}>{pack.levelCount} LEVELS</span>
          <span className={`${theme.coverText} opacity-40`}>/</span>
          <span className={theme.coverText}>{pack.sentenceCount} SENTENCES</span>
        </div>

        <span
          className={`absolute -left-9 -top-10 size-28 rounded-full border-2 border-ink opacity-15 ${theme.accent}`}
          aria-hidden
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-black tracking-tight">{pack.title}</h3>
            <p className="mt-1 text-sm font-medium text-muted">
              {pack.subtitle}
            </p>
          </div>
          {progress.bestRank ? (
            <RankBadge rank={progress.bestRank} />
          ) : null}
        </div>

        <div className="mt-auto pt-5">
          <div className="mb-2 flex items-center justify-between text-[11px] font-black tracking-[0.08em] text-muted">
            <span>PROGRESS</span>
            <span>
              {progress.completed} / {pack.levelCount}
            </span>
          </div>
          <ProgressSegments
            total={pack.levelCount}
            completed={progress.completed}
            accentClassName={theme.segment}
          />
          <div className="mt-5 flex items-center justify-between">
            <span className="text-sm font-black">{ctaLabel}</span>
            <span className="grid size-9 place-items-center rounded-full border-2 border-ink bg-lime transition group-hover:translate-x-1">
              <ArrowRight className="size-4" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
