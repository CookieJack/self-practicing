import type { CoursePackSummary, Rank } from "@typequest/shared";
import { Link, useNavigate } from "react-router";
import {
  ArrowRight,
  BookOpen,
  Flame,
  Keyboard,
  Trophy,
  Volume2,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { AppShell } from "@/components/AppShell";
import { PackCard } from "@/components/PackCard";
import { CardSkeleton, ErrorPanel } from "@/components/AsyncState";
import { Button } from "@/components/ui/button";
import { fetchCoursePacks } from "@/lib/api";
import { useAsyncData } from "@/lib/use-async-data";
import { cn } from "@/lib/utils";
import { getPackCtaLabel } from "@/features/courses/pack-theme";
import { getMistakes } from "@/features/review/mistakes";
import {
  getAllProgress,
  getLevelRecord,
  getPackProgress,
} from "@/features/progress/progress";

const steps = [
  {
    title: "看中文提示",
    body: "先给中文，自己回忆英文表达。不是照着抄，而是把句子从记忆里拉出来。",
    visual: "prompt",
  },
  {
    title: "逐词敲英文",
    body: "敲错会抖动、连击归零；一次敲对才算 Perfect。节奏感会推着你继续。",
    visual: "typing",
  },
  {
    title: "结算拿评级",
    body: "按准确率和 Perfect 占比评级，从 C 一路打到 SSS。下一关自动解锁。",
    visual: "result",
  },
] as const;

const darkRankStyles: Record<Rank, string> = {
  C: "text-paper/60",
  B: "text-sky-300",
  A: "text-emerald-300",
  S: "text-amber-300",
  SS: "text-flame",
  SSS: "bg-[linear-gradient(110deg,#ff7a3d_0%,#ffd166_45%,#d8f45b_100%)] bg-clip-text text-transparent",
};

function findNextLevelPath(packs: CoursePackSummary[]): string {
  if (packs.length === 0) {
    return "/#packs";
  }

  for (const pack of packs) {
    for (let index = 0; index < pack.levelCount; index += 1) {
      const levelId = `${pack.id}-l${index + 1}`;
      if (!getLevelRecord(levelId)) {
        return `/practice/${pack.id}/${levelId}`;
      }
    }
  }

  return `/packs/${packs[0]!.id}`;
}

export function HomePage() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();
  const packsQuery = useAsyncData(fetchCoursePacks, []);
  const packs = packsQuery.data ?? [];
  const totalLevels = packs.reduce((total, pack) => total + pack.levelCount, 0);
  const totalSentences = packs.reduce(
    (total, pack) => total + pack.sentenceCount,
    0,
  );
  const progress = getAllProgress(totalLevels);
  const mistakes = getMistakes();
  const topMistakes = mistakes.slice(0, 3);
  const ctaLabel = getPackCtaLabel(progress.completed, progress.totalLevels);
  const courseSummary =
    packs.length > 0
      ? `${packs.length} 个课程包 · ${totalLevels} 关 · ${totalSentences} 句`
      : "课程加载中";

  return (
    <AppShell>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-16 top-20 hidden select-none text-[19rem] font-black leading-none tracking-[-0.09em] text-ink/[0.025] lg:block"
          aria-hidden
        >
          TYPE
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 lg:grid-cols-[1.02fr_0.98fr] lg:pb-24 lg:pt-20">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-lime px-3.5 py-1.5 text-xs font-black shadow-hard-sm">
              <span className="size-1.5 rounded-full bg-ink" />
              TYPEQUEST · 句子打字街机
            </div>

            <h1 className="mt-7 max-w-xl text-5xl font-black leading-[0.95] tracking-[-0.055em] sm:text-6xl lg:text-6xl xl:text-7xl">
              看中文，敲英文
              <span className="mt-2 block">把句子敲进</span>
              <span className="block">
                <span className="relative isolate z-0 inline-block">
                  肌肉记忆
                  <span className="absolute -bottom-1 left-0 -z-10 h-3 w-full -rotate-1 rounded-full bg-flame/60" />
                </span>
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base font-medium leading-7 text-muted">
              连击、Perfect、SSS
              评级。每关十二句，几分钟打完，像玩游戏一样把表达练成条件反射。
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button
                size="lg"
                onClick={() => navigate(findNextLevelPath(packs))}
              >
                {ctaLabel}
                <ArrowRight className="size-4" />
              </Button>
              <a href="#packs">
                <Button size="lg" variant="outline">
                  浏览课程
                </Button>
              </a>
            </div>

            <div className="mt-9 flex flex-wrap gap-2 text-[11px] font-black text-muted">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/70 px-3 py-1.5">
                <Keyboard className="size-3.5" />
                电脑键盘体验最佳
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/70 px-3 py-1.5">
                <Volume2 className="size-3.5" />
                发音与音效
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 bg-white/70 px-3 py-1.5">
                <Trophy className="size-3.5" />
                无需登录
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="relative mx-auto w-full max-w-[500px] lg:mx-0 lg:ml-auto"
          >
            <div
              className="absolute -left-10 top-8 hidden size-36 rounded-full border-2 border-dashed border-ink/15 sm:block"
              aria-hidden
            />
            <div
              className="absolute -right-4 top-28 hidden font-mono text-[9px] font-black tracking-[0.24em] text-muted [writing-mode:vertical-rl] lg:block"
              aria-hidden
            >
              TYPE / REPEAT / MASTER
            </div>

            <div className="absolute -right-3 -top-4 z-20 rotate-3 rounded-full border-2 border-ink bg-sky px-3.5 py-2 text-sm font-black shadow-hard-sm">
              COMBO x12
            </div>

            <div className="relative rotate-[-1.5deg] rounded-card border-2 border-ink bg-white p-6 shadow-hard sm:p-7">
              <div className="flex items-center justify-between border-b-2 border-ink/10 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="grid size-8 place-items-center rounded-lg border-2 border-ink bg-lime text-[10px] font-black">
                    01
                  </span>
                  <div>
                    <p className="font-mono text-[10px] font-black tracking-[0.16em] text-muted">
                      LEVEL 01 · 初次见面
                    </p>
                    <p className="text-[13px] font-black">日常开口说</p>
                  </div>
                </div>
                <span className="font-mono text-[10px] font-black text-muted">
                  03 / 12
                </span>
              </div>

              <div className="mt-4 rounded-xl border-2 border-ink/10 bg-paper px-4 py-3">
                <p className="text-center text-xl font-black leading-snug">
                  嗨，我是莉莉。很高兴认识你。
                </p>
              </div>

              <div className="mt-4 rounded-xl border-2 border-ink bg-arena p-4 font-mono text-[clamp(1.05rem,3.6vw,1.35rem)] font-bold leading-relaxed text-paper">
                <span className="text-lime">Hi,</span>{" "}
                <span className="text-lime">I'm</span>{" "}
                <span className="text-lime">Lily.</span>{" "}
                <span className="text-paper">Nice</span>{" "}
                <span className="text-paper">to</span>{" "}
                <span className="border-b-2 border-flame text-paper">meet</span>{" "}
                <span className="text-paper/30">you.</span>
                <span className="animate-caret ml-1 inline-block h-4 w-0.5 bg-flame align-middle" />
              </div>

              <div className="mt-4 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {Array.from({ length: 12 }, (_, index) => (
                    <span
                      key={index}
                      className={cn(
                        "h-1.5 w-4 rounded-full",
                        index < 3 ? "bg-flame" : "bg-ink/10",
                      )}
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-ink/15 px-2 py-1 text-[10px] font-black">
                  <Flame className="size-3 text-flame" />
                  PERFECT
                </span>
              </div>
            </div>

            <div className="absolute -bottom-7 -right-2 z-20 rotate-[-4deg] rounded-xl border-2 border-ink bg-amber-300 px-4 py-2.5 shadow-hard-sm">
              <p className="font-mono text-[9px] font-black tracking-[0.16em]">
                RESULT
              </p>
              <p className="text-2xl font-black leading-none">
                SSS{" "}
                <span className="text-[10px] font-black tracking-normal">
                  99.2%
                </span>
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="border-y-2 border-ink bg-ink text-paper">
        <div className="mx-auto grid max-w-6xl grid-cols-1 divide-y-2 divide-paper/15 px-5 sm:grid-cols-3 sm:divide-x-2 sm:divide-y-0">
          <ScoreStat
            label="CLEARED"
            cnLabel="已通关"
            value={String(progress.completed)}
            suffix={`/ ${progress.totalLevels || "—"}`}
          />
          <ScoreStat
            label="BEST RANK"
            cnLabel="最高评级"
            value={progress.bestRank ?? "—"}
            rank={progress.bestRank}
          />
          <ScoreStat
            label="PERFECT WORDS"
            cnLabel="Perfect 单词"
            value={String(progress.perfectWords)}
          />
        </div>
        <div className="border-t border-paper/15">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3 font-mono text-[9px] font-black tracking-[0.16em] text-paper/35">
            <span>LOCAL RUN · 本机记录</span>
            <span>
              {totalLevels || "—"} LEVELS / {totalSentences || "—"} SENTENCES
            </span>
          </div>
        </div>
      </section>

      <section className="border-b-2 border-ink bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-black tracking-[0.16em] text-flame">
              <BookOpen className="size-3.5" />
              REVIEW
            </span>
            <p className="text-sm font-black">
              {mistakes.length > 0
                ? `错词本 · ${mistakes.length} 个易错词`
                : "错词本还是空的"}
            </p>
            <p className="text-xs font-bold text-muted">
              {mistakes.length > 0
                ? topMistakes.map((mistake) => mistake.display).join(" · ")
                : "练习中打错单词会自动收集"}
            </p>
          </div>
          <Link
            to={mistakes.length > 0 ? "/review" : "/#packs"}
            className="inline-flex w-fit items-center gap-1 rounded-full border-2 border-ink bg-lime px-3 py-1.5 text-xs font-black transition hover:-translate-y-0.5"
          >
            {mistakes.length > 0 ? "去复习" : "去练习"}
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </section>

      <section
        id="packs"
        className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20"
      >
        <SectionHeading
          index="01"
          label="COURSE PACKS"
          title="选一个场景，开打"
          description={
            packs.length > 0
              ? `${courseSummary}。通关上一关，才会解锁下一关。`
              : "正在加载课程包…"
          }
        />

        <div className="mt-10">
          {packsQuery.status === "loading" ? (
            <CardSkeleton />
          ) : packsQuery.status === "error" ? (
            <ErrorPanel message={packsQuery.error} onRetry={packsQuery.retry} />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {packs.map((pack, index) => (
                <PackCard
                  key={pack.id}
                  pack={pack}
                  progress={getPackProgress(pack.id)}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="border-t-2 border-ink bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <SectionHeading
            index="02"
            label="HOW IT WORKS"
            title="三步，进入心流"
            description="没有选择题，没有照抄。你只需要把中文意思，用英文敲出来。"
            dark
          />

          <div className="mt-12 grid gap-10 md:grid-cols-3">
            {steps.map((step, index) => (
              <div
                key={step.title}
                className="border-t-2 border-paper/20 pt-6"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] font-black tracking-[0.2em] text-paper/40">
                    STEP 0{index + 1}
                  </span>
                  <span className="text-5xl font-black leading-none text-paper/10">
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-xl font-black">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-paper/55">
                  {step.body}
                </p>
                <div className="mt-6">
                  <StepVisual type={step.visual} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-16 grid gap-6 rounded-card border-2 border-ink bg-lime p-6 text-ink sm:grid-cols-[1fr_auto] sm:items-center sm:p-8">
            <div>
              <p className="font-mono text-[10px] font-black tracking-[0.2em] text-ink/50">
                READY WHEN YOU ARE
              </p>
              <p className="mt-2 text-2xl font-black leading-tight sm:text-3xl">
                每天几句，把英语敲成条件反射。
              </p>
              <p className="mt-2 text-sm font-bold text-ink/60">
                进度自动保存在本机，随时回来继续。
              </p>
            </div>
            <Button
              variant="dark"
              size="lg"
              onClick={() => navigate(findNextLevelPath(packs))}
            >
              {ctaLabel}
              <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

function SectionHeading({
  index,
  label,
  title,
  description,
  dark = false,
}: {
  index: string;
  label: string;
  title: string;
  description?: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "font-mono text-[10px] font-black tracking-[0.2em]",
              dark ? "text-lime" : "text-flame",
            )}
          >
            {index} / {label}
          </span>
          <span
            className={cn(
              "h-px w-10",
              dark ? "bg-paper/25" : "bg-ink/15",
            )}
          />
        </div>
        <h2
          className={cn(
            "mt-3 text-3xl font-black tracking-tight sm:text-4xl",
            dark ? "text-paper" : "text-ink",
          )}
        >
          {title}
        </h2>
      </div>
      {description ? (
        <p
          className={cn(
            "max-w-sm text-sm font-medium leading-6",
            dark ? "text-paper/50" : "text-muted",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

function ScoreStat({
  label,
  cnLabel,
  value,
  suffix,
  rank,
}: {
  label: string;
  cnLabel: string;
  value: string;
  suffix?: string;
  rank?: Rank | null;
}) {
  const valueClass = rank
    ? darkRankStyles[rank]
    : value === "—"
      ? "text-paper/25"
      : "text-paper";

  return (
    <div className="relative px-2 py-8 sm:px-8 sm:py-10">
      <p className="font-mono text-[10px] font-black tracking-[0.2em] text-paper/45">
        {label}
      </p>
      <p className="mt-1 text-xs font-bold text-paper/60">{cnLabel}</p>
      <p
        className={cn(
          "mt-3 text-4xl font-black leading-none tracking-[-0.04em] tabular-nums sm:text-5xl",
          valueClass,
        )}
      >
        {value}
        {suffix ? (
          <span className="ml-2 text-base font-black tracking-normal text-paper/30">
            {suffix}
          </span>
        ) : null}
      </p>
      <span
        className="absolute right-4 top-4 font-mono text-xs text-paper/15"
        aria-hidden
      >
        +
      </span>
    </div>
  );
}

function StepVisual({ type }: { type: "prompt" | "typing" | "result" }) {
  if (type === "prompt") {
    return (
      <div className="rounded-xl border-2 border-paper/15 bg-paper/[0.04] p-4">
        <p className="font-mono text-[9px] font-black tracking-[0.18em] text-paper/35">
          PROMPT
        </p>
        <p className="mt-2 text-center text-sm font-black leading-6 text-paper">
          嗨，我是莉莉。
          <br />
          很高兴认识你。
        </p>
      </div>
    );
  }

  if (type === "typing") {
    return (
      <div className="rounded-xl border-2 border-paper/15 bg-arena p-4 font-mono text-sm font-bold leading-relaxed text-paper">
        <p className="font-sans text-[9px] font-black tracking-[0.18em] text-paper/35">
          TYPING
        </p>
        <p className="mt-2">
          <span className="text-lime">Hi,</span>{" "}
          <span className="text-lime">I'm</span>{" "}
          <span className="border-b-2 border-flame">Lily</span>
          <span className="text-paper/30">.</span>{" "}
          <span className="text-paper/25">Nice to meet you.</span>
          <span className="animate-caret ml-1 inline-block h-3.5 w-0.5 bg-flame align-middle" />
        </p>
        <p className="mt-2 inline-flex items-center gap-1 rounded-full border border-lime/40 px-2 py-0.5 font-sans text-[9px] font-black text-lime">
          <Flame className="size-3" />
          PERFECT · x12
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border-2 border-paper/15 bg-paper/[0.04] p-4">
      <p className="font-mono text-[9px] font-black tracking-[0.18em] text-paper/35">
        RESULT
      </p>
      <div className="mt-2 flex items-end justify-between">
        <span className="bg-[linear-gradient(110deg,#ff7a3d_0%,#ffd166_45%,#d8f45b_100%)] bg-clip-text text-3xl font-black leading-none text-transparent">
          SSS
        </span>
        <div className="text-right">
          <p className="text-[9px] font-bold text-paper/40">准确率</p>
          <p className="text-sm font-black text-paper">99.2%</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between border-t border-paper/10 pt-2 text-[9px] font-bold text-paper/40">
        <span>最大连击 x50</span>
        <span>下一关已解锁</span>
      </div>
    </div>
  );
}
