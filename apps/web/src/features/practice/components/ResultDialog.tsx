import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { RANK_ORDER } from "@typequest/shared";
import confetti from "canvas-confetti";
import { motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RankBadge, rankTextStyles } from "@/components/RankBadge";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { LevelResult } from "../engine/types";

interface ResultDialogProps {
  open: boolean;
  result: LevelResult;
  levelTitle: string;
  isNewBest: boolean;
  hasNext: boolean;
  onRetry: () => void;
  onNext: () => void;
  onBack: () => void;
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="rounded-xl border-2 border-ink bg-white px-3 py-2.5">
      <p className="text-[10px] font-black tracking-[0.14em] text-muted">
        {label}
      </p>
      <p className="mt-1 text-lg font-black leading-tight">{value}</p>
    </div>
  );
}

export function ResultDialog({
  open,
  result,
  levelTitle,
  isNewBest,
  hasNext,
  onRetry,
  onNext,
  onBack,
}: ResultDialogProps) {
  const reduceMotion = useReducedMotion();
  const firedRef = useRef(false);

  useEffect(() => {
    if (!open) {
      firedRef.current = false;
      return;
    }

    if (firedRef.current || reduceMotion) {
      return;
    }

    if (RANK_ORDER[result.rank] < RANK_ORDER.S) {
      return;
    }

    firedRef.current = true;
    const colors = ["#FF5A1F", "#D8F45B", "#6EC5FF", "#17181C"];
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.65 },
      colors,
      zIndex: 45,
    });
    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 60,
        spread: 100,
        origin: { y: 0.6 },
        colors,
        zIndex: 45,
      });
    }, 160);

    return () => window.clearTimeout(timer);
  }, [open, reduceMotion, result.rank]);

  const runAction = (action: () => void) => {
    confetti.reset();
    action();
  };

  const comment =
    result.rank === "SSS"
      ? "教科书级别的表现。"
      : result.rank === "SS" || result.rank === "S"
        ? "节奏很稳，再刷一次冲 SSS。"
        : "先求准确，再求速度。";

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          confetti.reset();
          onBack();
        }
      }}
    >
      <DialogContent
        showClose={false}
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogTitle className="flex items-center gap-2 text-lg font-black">
          <Sparkles className="size-5 text-flame" />
          练习结算
        </DialogTitle>
        <DialogDescription className="sr-only">
          本关评级与数据统计
        </DialogDescription>

        <div className="mt-5 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex items-end gap-3">
            <motion.span
              initial={
                reduceMotion ? false : { scale: 0.55, opacity: 0, rotate: -5 }
              }
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className={cn(
                "text-7xl font-black leading-none tracking-[-0.06em] sm:text-8xl",
                rankTextStyles[result.rank],
              )}
            >
              {result.rank}
            </motion.span>
            {isNewBest ? (
              <span className="mb-2 inline-flex items-center gap-1 rounded-full border-2 border-ink bg-lime px-2.5 py-1 text-xs font-black">
                <Sparkles className="size-3.5" />
                新纪录
              </span>
            ) : null}
          </div>

          <div>
            <p className="text-sm font-bold text-muted">{levelTitle}</p>
            <p className="mt-1 text-2xl font-black">本关完成！</p>
            <p className="mt-1 text-xs font-medium text-muted">{comment}</p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <Stat label="准确率" value={`${result.accuracy}%`} />
          <Stat label="速度" value={`${result.wpm} WPM`} />
          <Stat label="最大连击" value={`x${result.maxCombo}`} />
          <Stat label="用时" value={formatDuration(result.durationMs)} />
          <Stat
            label="Perfect 单词"
            value={`${result.perfectWords} / ${result.totalWords}`}
          />
          <Stat
            label="评级"
            value={<RankBadge rank={result.rank} className="mt-1 text-base" />}
          />
        </div>

        <div className="mt-7 flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" onClick={() => runAction(onBack)}>
            <ArrowLeft className="size-4" />
            返回课程
          </Button>
          <Button variant="outline" onClick={() => runAction(onRetry)}>
            <RotateCcw className="size-4" />
            再来一次
          </Button>
          {hasNext ? (
            <Button onClick={() => runAction(onNext)}>
              下一关
              <ArrowRight className="size-4" />
            </Button>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
