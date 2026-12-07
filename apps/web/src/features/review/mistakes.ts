import type { SessionSentence, SessionWord } from "@/features/practice/engine/types";

const STORAGE_KEY = "typequest:mistakes:v1";
const MAX_RECORDS = 300;
export const MISTAKE_THRESHOLD = 3;

export interface MistakeWordRecord {
  word: string;
  display: string;
  wrongCount: number;
  reviewStreak?: number;
  lastMistakeAt: string;
  packId: string;
  packTitle?: string;
  levelId: string;
  levelTitle?: string;
  levelNumber?: number;
  difficulty?: string;
  sentenceId: string;
  chinese: string;
  english: string;
}

export interface MistakeState {
  version: 1;
  words: Record<string, MistakeWordRecord>;
}

export interface MistakeInput {
  word: string;
  display: string;
  wrongCount: number;
  lastMistakeAt: string;
  packId: string;
  packTitle?: string;
  levelId: string;
  levelTitle?: string;
  levelNumber?: number;
  difficulty?: string;
  sentence: Pick<SessionSentence, "id" | "chinese" | "english">;
}

export function emptyMistakeState(): MistakeState {
  return { version: 1, words: {} };
}

export function mergeMistakeRecord(
  state: MistakeState,
  input: MistakeInput,
): MistakeState {
  const previous = state.words[input.word];

  return {
    version: 1,
    words: {
      ...state.words,
      [input.word]: {
        word: input.word,
        display: input.display,
        wrongCount: (previous?.wrongCount ?? 0) + input.wrongCount,
        reviewStreak: previous?.reviewStreak ?? 0,
        lastMistakeAt: input.lastMistakeAt,
        packId: input.packId,
        packTitle: input.packTitle ?? previous?.packTitle,
        levelId: input.levelId,
        levelTitle: input.levelTitle ?? previous?.levelTitle,
        levelNumber: input.levelNumber ?? previous?.levelNumber,
        difficulty: input.difficulty ?? previous?.difficulty,
        sentenceId: input.sentence.id,
        chinese: input.sentence.chinese,
        english: input.sentence.english,
      },
    },
  };
}

export function pruneMistakes(
  state: MistakeState,
  maxRecords = MAX_RECORDS,
): MistakeState {
  const entries = Object.entries(state.words);

  if (entries.length <= maxRecords) {
    return state;
  }

  const removeCount = entries.length - maxRecords;
  const oldest = entries
    .sort(([, a], [, b]) => a.lastMistakeAt.localeCompare(b.lastMistakeAt))
    .slice(0, removeCount);

  const words = { ...state.words };
  oldest.forEach(([word]) => {
    delete words[word];
  });

  return { version: 1, words };
}

export function sortMistakes(
  records: MistakeWordRecord[],
): MistakeWordRecord[] {
  return [...records].sort(
    (a, b) =>
      (b.reviewStreak ?? 0) - (a.reviewStreak ?? 0) ||
      b.wrongCount - a.wrongCount ||
      b.lastMistakeAt.localeCompare(a.lastMistakeAt) ||
      a.word.localeCompare(b.word),
  );
}

function readRawMistakes(): MistakeState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return emptyMistakeState();
    }

    const parsed = JSON.parse(raw) as Partial<MistakeState>;
    if (
      parsed.version !== 1 ||
      !parsed.words ||
      typeof parsed.words !== "object"
    ) {
      return emptyMistakeState();
    }

    return { version: 1, words: parsed.words };
  } catch {
    return emptyMistakeState();
  }
}

function persist(state: MistakeState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage may be unavailable in private mode
  }
}

export function shouldRecordMistake(word: SessionWord): boolean {
  return (
    word.errorCount > MISTAKE_THRESHOLD && word.token.target.length > 0
  );
}

export function recordMistakes({
  packId,
  packTitle,
  levelId,
  levelTitle,
  levelNumber,
  difficulty,
  sentence,
  words,
}: {
  packId: string;
  packTitle?: string;
  levelId: string;
  levelTitle?: string;
  levelNumber?: number;
  difficulty?: string;
  sentence: Pick<SessionSentence, "id" | "chinese" | "english">;
  words: SessionWord[];
}): number {
  const mistaken = words.filter(shouldRecordMistake);

  if (mistaken.length === 0) {
    return 0;
  }

  const at = new Date().toISOString();
  let state = readRawMistakes();

  for (const word of mistaken) {
    state = mergeMistakeRecord(state, {
      word: word.token.target,
      display: word.token.text,
      wrongCount: word.errorCount,
      lastMistakeAt: at,
      packId,
      packTitle,
      levelId,
      levelTitle,
      levelNumber,
      difficulty,
      sentence,
    });
  }

  state = pruneMistakes(state);
  persist(state);

  return mistaken.length;
}

export function getMistakes(): MistakeWordRecord[] {
  return sortMistakes(
    Object.values(readRawMistakes().words).filter(
      (record) => record.wrongCount > MISTAKE_THRESHOLD,
    ),
  );
}

export function getMistakeCount(): number {
  return Object.values(readRawMistakes().words).filter(
    (record) => record.wrongCount > MISTAKE_THRESHOLD,
  ).length;
}

export function removeMistake(word: string): void {
  const state = readRawMistakes();
  if (!state.words[word]) {
    return;
  }

  const words = { ...state.words };
  delete words[word];
  persist({ version: 1, words });
}

export function clearMistakes(): void {
  persist(emptyMistakeState());
}

export function applyReviewMistake(
  record: MistakeWordRecord,
  at = new Date().toISOString(),
): MistakeWordRecord {
  return {
    ...record,
    reviewStreak: (record.reviewStreak ?? 0) + 1,
    wrongCount: record.wrongCount + 1,
    lastMistakeAt: at,
  };
}

export function applyReviewSuccess(
  record: MistakeWordRecord,
): MistakeWordRecord {
  return { ...record, reviewStreak: 0 };
}

export function recordReviewMistake(word: string): void {
  const state = readRawMistakes();
  const record = state.words[word];

  if (!record) {
    return;
  }

  state.words[word] = applyReviewMistake(record);
  persist(pruneMistakes(state));
}

export function recordReviewSuccess(word: string): void {
  const state = readRawMistakes();
  const record = state.words[word];

  if (!record || !record.reviewStreak) {
    return;
  }

  state.words[word] = applyReviewSuccess(record);
  persist(state);
}

export function buildCloze(english: string, word: string): string {
  if (!word) {
    return english;
  }

  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(^|[^A-Za-z0-9'-])(${escaped})(?=$|[^A-Za-z0-9'-])`,
    "i",
  );
  return english.replace(pattern, (_match, prefix: string) => {
    return `${prefix}____`;
  });
}

export function splitAroundWord(
  english: string,
  word: string,
): [string, string | null, string] {
  if (!word) {
    return [english, null, ""];
  }

  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(
    `(^|[^A-Za-z0-9'-])(${escaped})(?=$|[^A-Za-z0-9'-])`,
    "i",
  );
  const match = pattern.exec(english);

  if (!match) {
    return [english, null, ""];
  }

  const prefix = match[1] ?? "";
  const start = (match.index ?? 0) + prefix.length;
  const end = start + match[2]!.length;

  return [english.slice(0, start), english.slice(start, end), english.slice(end)];
}
