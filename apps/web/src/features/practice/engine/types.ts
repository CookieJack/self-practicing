import type { Rank, SentenceGrammar } from "@typequest/shared";

export interface SessionSentence {
  id: string;
  chinese: string;
  english: string;
  grammar?: SentenceGrammar | null;
}

export interface Token {
  /** 原词中的字母/数字/撇号/连字符部分，保留原始大小写 */
  text: string;
  /** 用于输入比较的规范化目标（小写） */
  target: string;
  /** 词尾标点，只展示、不要求输入 */
  suffix: string;
}

export type WordStatus = "pending" | "active" | "correct" | "error";

export interface SessionWord {
  token: Token;
  typed: string;
  status: WordStatus;
  hadError: boolean;
  errorCount: number;
}

export interface SessionStats {
  correctChars: number;
  wrongChars: number;
  perfectWords: number;
  totalWords: number;
  wrongSubmits: number;
  revealCount: number;
  combo: number;
  maxCombo: number;
  startedAt: number | null;
  finishedAt: number | null;
}

export type SessionPhase = "typing" | "sentence-correct" | "finished";

export type SessionEvent =
  | "none"
  | "word-complete"
  | "sentence-complete"
  | "wrong-space"
  | "wrong-enter"
  | "reveal"
  | "finished";

export interface SessionState {
  sentences: SessionSentence[];
  sentenceIndex: number;
  words: SessionWord[];
  activeWordIndex: number;
  phase: SessionPhase;
  revealed: boolean;
  stats: SessionStats;
  event: SessionEvent;
  eventId: number;
}

export type SessionAction =
  | { type: "TYPE_CHAR"; char: string }
  | { type: "BACKSPACE" }
  | { type: "SPACE" }
  | { type: "ENTER" }
  | { type: "REVEAL" }
  | { type: "RESET_LEVEL" };

export interface LevelResult {
  rank: Rank;
  accuracy: number;
  wpm: number;
  durationMs: number;
  maxCombo: number;
  perfectWords: number;
  totalWords: number;
}
