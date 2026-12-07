import { RANK_ORDER, type Rank } from "@typequest/shared";
import type { LevelResult } from "@/features/practice/engine/types";

const STORAGE_KEY = "typequest:progress:v1";

export interface LevelRecord {
  bestRank: Rank;
  bestAccuracy: number;
  bestWpm: number;
  bestPerfectWords: number;
  maxCombo: number;
  attempts: number;
  lastPlayedAt: string;
}

interface ProgressState {
  version: 1;
  levels: Record<string, LevelRecord>;
}

export interface PackProgress {
  completed: number;
  bestRank: Rank | null;
  perfectWords: number;
}

export interface SaveLevelResultOutcome {
  isNewBest: boolean;
  previousRank: Rank | null;
}

function emptyProgress(): ProgressState {
  return { version: 1, levels: {} };
}

function readRawProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptyProgress();
    }

    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    if (
      parsed.version !== 1 ||
      !parsed.levels ||
      typeof parsed.levels !== "object"
    ) {
      return emptyProgress();
    }

    return { version: 1, levels: parsed.levels };
  } catch {
    return emptyProgress();
  }
}

function persist(progress: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // localStorage may be unavailable in private mode
  }
}

function higherRank(a: Rank | null, b: Rank | null): Rank | null {
  if (!a) {
    return b;
  }
  if (!b) {
    return a;
  }
  return RANK_ORDER[a] >= RANK_ORDER[b] ? a : b;
}

export function getLevelRecord(levelId: string): LevelRecord | undefined {
  return readRawProgress().levels[levelId];
}

export function saveLevelResult(
  levelId: string,
  result: LevelResult,
): SaveLevelResultOutcome {
  const progress = readRawProgress();
  const previous = progress.levels[levelId];
  const previousRank = previous?.bestRank ?? null;

  const isNewBest =
    !previous || RANK_ORDER[result.rank] > RANK_ORDER[previous.bestRank];
  const isBetter =
    !previous ||
    isNewBest ||
    (RANK_ORDER[result.rank] === RANK_ORDER[previous.bestRank] &&
      result.accuracy >= previous.bestAccuracy);

  progress.levels[levelId] = {
    bestRank: isBetter ? result.rank : previous!.bestRank,
    bestAccuracy: isBetter ? result.accuracy : previous!.bestAccuracy,
    bestWpm: isBetter ? result.wpm : previous!.bestWpm,
    bestPerfectWords: isBetter
      ? result.perfectWords
      : previous!.bestPerfectWords,
    maxCombo: Math.max(previous?.maxCombo ?? 0, result.maxCombo),
    attempts: (previous?.attempts ?? 0) + 1,
    lastPlayedAt: new Date().toISOString(),
  };

  persist(progress);

  return { isNewBest, previousRank };
}

export function isLevelUnlocked(levelIds: string[], index: number): boolean {
  if (index <= 0) {
    return true;
  }
  return Boolean(getLevelRecord(levelIds[index - 1]!));
}

export function getPackProgress(packId: string): PackProgress {
  const records = Object.entries(readRawProgress().levels)
    .filter(([levelId]) => levelId.startsWith(`${packId}-`))
    .map(([, record]) => record);

  return {
    completed: records.length,
    bestRank: records.reduce<Rank | null>(
      (best, record) => higherRank(best, record.bestRank),
      null,
    ),
    perfectWords: records.reduce(
      (total, record) => total + record.bestPerfectWords,
      0,
    ),
  };
}

export function getAllProgress(totalLevels: number): PackProgress & {
  totalLevels: number;
} {
  const records = Object.values(readRawProgress().levels);

  return {
    completed: records.length,
    totalLevels,
    bestRank: records.reduce<Rank | null>(
      (best, record) => higherRank(best, record.bestRank),
      null,
    ),
    perfectWords: records.reduce(
      (total, record) => total + record.bestPerfectWords,
      0,
    ),
  };
}
