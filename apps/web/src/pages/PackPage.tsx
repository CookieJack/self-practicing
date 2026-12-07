import { Link, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { RankBadge } from "@/components/RankBadge";
import { ErrorPanel } from "@/components/AsyncState";
import { ProgressSegments } from "@/features/courses/ProgressSegments";
import {
  getPackCtaLabel,
  packThemes,
} from "@/features/courses/pack-theme";
import { fetchCoursePack } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import { cn } from "@/lib/utils";
import {
  getLevelRecord,
  getPackProgress,
  isLevelUnlocked,
} from "@/features/progress/progress";

export function PackPage() {
  const { packId } = useParams();
  const navigate = useNavigate();
  const query = useAsyncData(
    (signal) => fetchCoursePack(packId ?? "", signal),
    [packId],
  );

  if (!packId) {
    return <PackMissing />;
  }

  if (query.status === "loading") {
    return (
      <AppShell>
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="h-4 w-24 animate-pulse rounded-full bg-ink/10" />
          <div className="mt-7 grid gap-8 lg:grid-cols-[360px_1fr]">
            <div className="h-[540px] animate-pulse rounded-card border-2 border-ink/15 bg-white/50" />
            <div className="space-y-3">
              <div className="h-12 w-44 animate-pulse rounded-full bg-ink/10" />
              {Array.from({ length: 5 }, (_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-card border-2 border-ink/15 bg-white/50"
                />
              ))}
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  if (query.status === "error") {
    return (
      <AppShell>
        <div className="mx-auto max-w-3xl px-5 py-16">
          <ErrorPanel message={query.error} onRetry={query.retry} />
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => navigate("/")}
          >
            返回首页
          </Button>
        </div>
      </AppShell>
    );
  }

  const pack = query.data;
  const theme = packThemes[pack.theme];
  const progress = getPackProgress(pack.id);
  const levelIds = pack.levels.map((level) => level.id);
  const nextLevelIndex = pack.levels.findIndex(
    (level, index) =>
      isLevelUnlocked(levelIds, index) && !getLevelRecord(level.id),
  );
  const nextLevel =
    nextLevelIndex >= 0 ? pack.levels[nextLevelIndex]! : null;
  const primaryLevel = nextLevel ?? pack.levels[0]!;
  const ctaLabel = getPackCtaLabel(progress.completed, pack.levelCount);
  const sentencesPerLevel = pack.levels[0]?.sentences.length ?? 8;

  return (
    <AppShell>
      <div className="mx-auto max-w-6xl px-5 py-8 lg:py-12">
        <nav className="flex items-center gap-2 text-xs font-bold text-muted">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg transition hover:text-ink"
          >
            <ArrowLeft className="size-3.5" />
            全部课程
          </Link>
          <span className="text-ink/20">/</span>
          <span className="truncate text-ink/50">{pack.title}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[360px_1fr] lg:items-start lg:gap-10">
          <aside className="lg:sticky lg:top-28">
            <div className="overflow-hidden rounded-card border-2 border-ink bg-white shadow-hard">
              <div
                className={`relative h-48 overflow-hidden border-b-2 border-ink p-5 ${theme.cover}`}
              >
                <div className="relative z-10 flex items-start justify-between">
                  <span
                    className={`font-mono text-[10px] font-black tracking-[0.2em] ${theme.coverText}`}
                  >
                    COURSE PACK
                  </span>
                  <Badge tone="ink">{pack.difficulty}</Badge>
                </div>

                <span className="absolute left-5 top-14 z-10 grid size-20 place-items-center rounded-2xl border-2 border-ink bg-white/75 text-5xl shadow-hard-sm">
                  {pack.emoji}
                </span>

                <span
                  className={`absolute -bottom-10 -right-2 select-none text-[8rem] font-black leading-none opacity-10 ${theme.coverText}`}
                  aria-hidden
                >
                  {pack.title.slice(0, 1)}
                </span>

                <span
                  className={`absolute -right-10 -top-12 size-32 rounded-full border-2 border-ink opacity-15 ${theme.accent}`}
                  aria-hidden
                />

                <div className="absolute bottom-4 left-5 z-10 flex items-center gap-2 font-mono text-[9px] font-black tracking-[0.14em]">
                  <span
                    className={`size-2 rounded-full border border-ink ${theme.accent}`}
                  />
                  <span className={theme.coverText}>
                    {pack.levelCount} LEVELS
                  </span>
                  <span className={`${theme.coverText} opacity-40`}>/</span>
                  <span className={theme.coverText}>
                    {pack.sentenceCount} SENTENCES
                  </span>
                </div>
              </div>

              <div className="p-5">
                <h1 className="text-3xl font-black tracking-tight">
                  {pack.title}
                </h1>
                <p className="mt-1 text-sm font-bold text-muted">
                  {pack.subtitle}
                </p>
                <p className="mt-4 text-sm leading-6 text-muted">
                  {pack.description}
                </p>
                <p className="mt-2 text-[11px] font-bold text-muted">
                  难度递进 · {pack.levels[0]?.difficulty ?? "入门"} →{" "}
                  {pack.levels[pack.levels.length - 1]?.difficulty ?? "进阶"}
                </p>

                <div className="mt-6">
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
                    className="h-3"
                  />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-xl border-2 border-ink bg-paper px-3 py-2.5">
                    <p className="text-[10px] font-black tracking-[0.14em] text-muted">
                      已通关
                    </p>
                    <p className="mt-1 text-2xl font-black tabular-nums leading-none">
                      {progress.completed}
                      <span className="text-sm text-muted">
                        {" "}
                        / {pack.levelCount}
                      </span>
                    </p>
                  </div>
                  <div className="rounded-xl border-2 border-ink bg-paper px-3 py-2.5">
                    <p className="text-[10px] font-black tracking-[0.14em] text-muted">
                      最佳评级
                    </p>
                    <div className="mt-1">
                      {progress.bestRank ? (
                        <RankBadge
                          rank={progress.bestRank}
                          className="text-base"
                        />
                      ) : (
                        <span className="text-2xl font-black text-muted">
                          —
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  {nextLevel ? (
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-black tracking-[0.08em] text-muted">
                      <span className="size-1.5 rounded-full bg-flame" />
                      NEXT UP · 第 {nextLevelIndex + 1} 关 ·{" "}
                      {nextLevel.title}
                    </p>
                  ) : (
                    <p className="mb-2 flex items-center gap-1.5 text-[11px] font-black tracking-[0.08em] text-muted">
                      <Check className="size-3.5 text-emerald-600" />
                      全部通关 · 可以再刷一轮
                    </p>
                  )}
                  <Button
                    className="w-full"
                    size="lg"
                    onClick={() =>
                      navigate(`/practice/${pack.id}/${primaryLevel.id}`)
                    }
                  >
                    {ctaLabel}
                    <ArrowRight className="size-4" />
                  </Button>
                </div>
              </div>
            </div>
          </aside>

          <section>
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink/10 pb-4">
              <div>
                <p className="font-mono text-[10px] font-black tracking-[0.2em] text-flame">
                  LEVEL MAP
                </p>
                <h2 className="mt-1 text-2xl font-black tracking-tight">
                  关卡路径
                </h2>
              </div>
              <p className="text-xs font-bold text-muted">
                按顺序解锁 · 每关 {sentencesPerLevel} 句
              </p>
            </div>

            <div className="relative">
              <div
                className="absolute bottom-10 left-[37px] top-10 border-l-2 border-dashed border-ink/20 sm:left-[41px]"
                aria-hidden
              />
              <ol className="space-y-3">
                {pack.levels.map((level, index) => {
                  const record = getLevelRecord(level.id);
                  const unlocked = isLevelUnlocked(levelIds, index);
                  const isNext = index === nextLevelIndex;

                  return (
                    <li key={level.id}>
                      <button
                        type="button"
                        disabled={!unlocked}
                        onClick={() =>
                          navigate(`/practice/${pack.id}/${level.id}`)
                        }
                        className={cn(
                          "group relative flex w-full items-center gap-4 rounded-card border-2 border-ink bg-white p-4 text-left transition duration-150 sm:p-5",
                          record &&
                            "shadow-hard-sm hover:-translate-y-0.5 hover:shadow-hard",
                          isNext &&
                            "border-flame shadow-hard ring-4 ring-flame/10 hover:-translate-y-0.5",
                          !unlocked &&
                            "hatch cursor-not-allowed border-ink/15 bg-white/50 opacity-65",
                        )}
                      >
                        <span
                          className={cn(
                            "relative z-10 grid size-11 shrink-0 place-items-center rounded-full border-2 border-ink text-sm font-black",
                            record && "bg-lime",
                            isNext && "animate-pulse-ring bg-flame text-white",
                            !record && unlocked && !isNext && "bg-paper",
                            !unlocked && "bg-neutral-200 text-ink/60",
                          )}
                        >
                          {record ? (
                            <Check className="size-5" />
                          ) : unlocked ? (
                            index + 1
                          ) : (
                            <LockKeyhole className="size-4" />
                          )}
                        </span>

                        <span className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-black tracking-[0.16em] text-muted">
                              Lv.{index + 1} · {level.difficulty}
                            </span>
                            {record ? (
                              <Badge tone="lime">已完成</Badge>
                            ) : isNext ? (
                              <Badge tone="flame">下一关</Badge>
                            ) : null}
                          </span>
                          <span className="mt-1 block text-base font-black">
                            {level.title}
                          </span>
                          <span className="mt-1 block text-xs font-medium text-muted">
                            {level.sentences.length} 句
                            {record
                              ? ` · 最佳 ${record.bestAccuracy}% · ${record.bestWpm} WPM`
                              : isNext
                                ? " · 从这一关继续"
                                : " · 通关上一关后解锁"}
                          </span>
                        </span>

                        <span
                          className={cn(
                            "hidden shrink-0 items-center gap-1 rounded-full border-2 px-3 py-1 text-xs font-black sm:inline-flex",
                            record && "border-ink bg-white",
                            unlocked &&
                              !record &&
                              "border-ink bg-flame text-white",
                            !unlocked && "border-ink/15 text-muted",
                          )}
                        >
                          {record ? (
                            <>
                              <RotateCcw className="size-3.5" />
                              重练
                            </>
                          ) : unlocked ? (
                            <>
                              开始
                              <ArrowRight className="size-3.5" />
                            </>
                          ) : (
                            <LockKeyhole className="size-3.5" />
                          )}
                        </span>

                        {unlocked ? (
                          <ChevronRight className="size-5 shrink-0 text-ink sm:hidden" />
                        ) : (
                          <LockKeyhole className="size-4 shrink-0 text-muted sm:hidden" />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="mt-6 rounded-xl border-2 border-ink/10 bg-white/50 px-4 py-3 text-xs font-bold leading-5 text-muted">
              小提示：显示答案后本关最高只能拿 A；想冲 SSS，就靠连击和一次敲对。
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function PackMissing() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        <p className="text-3xl font-black">课程包不存在</p>
        <p className="mt-2 text-sm text-muted">
          链接可能已失效，返回首页重新选一门课吧。
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-xl border-2 border-ink bg-lime px-5 py-2.5 text-sm font-black shadow-hard-sm"
        >
          返回首页
        </Link>
      </div>
    </AppShell>
  );
}
