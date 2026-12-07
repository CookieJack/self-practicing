import type { Rank } from "@typequest/shared";
import { RANK_ORDER } from "@typequest/shared";
import type { LevelResult, SessionStats } from "./types";

export function computeAccuracy(stats: SessionStats): number {
  const total = stats.correctChars + stats.wrongChars;
  if (total === 0) {
    return 0;
  }
  return Math.max(0, Math.min(100, (stats.correctChars / total) * 100));
}

export function computeDurationMs(stats: SessionStats): number {
  if (stats.startedAt === null || stats.finishedAt === null) {
    return 0;
  }
  return Math.max(0, stats.finishedAt - stats.startedAt);
}

export function computeWpm(stats: SessionStats, durationMs: number): number {
  if (durationMs <= 0) {
    return 0;
  }
  const minutes = durationMs / 60_000;
  return Math.round((stats.correctChars / 5 / minutes) * 10) / 10;
}

export function computeRank(stats: SessionStats): Rank {
  const accuracy = computeAccuracy(stats);
  const perfectRate = stats.perfectWords / Math.max(1, stats.totalWords);

  let rank: Rank = "C";

  if (accuracy >= 98 && perfectRate >= 0.9) {
    rank = "SSS";
  } else if (accuracy >= 96 && perfectRate >= 0.8) {
    rank = "SS";
  } else if (accuracy >= 93 && perfectRate >= 0.6) {
    rank = "S";
  } else if (accuracy >= 90) {
    rank = "A";
  } else if (accuracy >= 80) {
    rank = "B";
  }

  if (stats.revealCount > 0 && RANK_ORDER[rank] > RANK_ORDER.A) {
    return "A";
  }

  return rank;
}

export function buildLevelResult(stats: SessionStats): LevelResult {
  const durationMs = computeDurationMs(stats);

  return {
    rank: computeRank(stats),
    accuracy: Math.round(computeAccuracy(stats) * 10) / 10,
    wpm: computeWpm(stats, durationMs),
    durationMs,
    maxCombo: stats.maxCombo,
    perfectWords: stats.perfectWords,
    totalWords: stats.totalWords,
  };
}
