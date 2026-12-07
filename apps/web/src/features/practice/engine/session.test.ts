import { describe, expect, it } from "vitest";
import {
  createSession,
  sessionReducer,
} from "./session";
import type { SessionAction, SessionState } from "./types";
import { buildLevelResult } from "./scoring";

function typeText(state: SessionState, text: string): SessionState {
  return text
    .split("")
    .reduce(
      (current, char) =>
        sessionReducer(current, { type: "TYPE_CHAR", char }),
      state,
    );
}

function press(
  state: SessionState,
  type: Extract<
    SessionAction["type"],
    "BACKSPACE" | "SPACE" | "ENTER" | "REVEAL" | "RESET_LEVEL"
  >,
): SessionState {
  return sessionReducer(state, { type } as SessionAction);
}

function sentence(id: string, english: string) {
  return { id, chinese: id, english };
}

describe("sessionReducer basic typing", () => {
  it("advances word by word and counts perfect words and combo", () => {
    let state = createSession([sentence("s1", "Hi there.")]);

    expect(state.words.map((word) => word.token.target)).toEqual([
      "hi",
      "there",
    ]);
    expect(state.words[0]?.status).toBe("active");

    state = typeText(state, "Hi");

    expect(state.stats.correctChars).toBe(2);
    expect(state.stats.wrongChars).toBe(0);
    expect(state.activeWordIndex).toBe(0);
    expect(state.stats.startedAt).not.toBeNull();

    state = press(state, "SPACE");

    expect(state.words[0]?.status).toBe("correct");
    expect(state.activeWordIndex).toBe(1);
    expect(state.words[1]?.status).toBe("active");
    expect(state.stats.perfectWords).toBe(1);
    expect(state.stats.combo).toBe(1);
    expect(state.stats.maxCombo).toBe(1);
    expect(state.event).toBe("word-complete");
  });

  it("counts wrong characters, resets combo, and blocks Perfect after backspace", () => {
    let state = createSession([sentence("s1", "Hi there.")]);

    state = typeText(state, "Hx");

    expect(state.stats.correctChars).toBe(1);
    expect(state.stats.wrongChars).toBe(1);
    expect(state.stats.combo).toBe(0);
    expect(state.words[0]?.status).toBe("error");
    expect(state.words[0]?.hadError).toBe(true);
    expect(state.words[0]?.errorCount).toBe(1);

    state = press(state, "BACKSPACE");
    expect(state.words[0]?.typed).toBe("H");
    expect(state.words[0]?.status).toBe("active");
    expect(state.words[0]?.errorCount).toBe(1);

    state = typeText(state, "i");
    state = press(state, "SPACE");

    expect(state.words[0]?.status).toBe("correct");
    expect(state.stats.perfectWords).toBe(0);
    expect(state.stats.combo).toBe(0);
    expect(state.stats.maxCombo).toBe(0);
  });

  it("does not advance on a wrong space and counts a wrong submit", () => {
    let state = createSession([sentence("s1", "Hi there.")]);

    state = typeText(state, "Ho");
    state = press(state, "SPACE");

    expect(state.activeWordIndex).toBe(0);
    expect(state.words[0]?.status).toBe("error");
    expect(state.words[0]?.errorCount).toBe(2);
    expect(state.stats.wrongSubmits).toBe(1);
    expect(state.stats.combo).toBe(0);
    expect(state.event).toBe("wrong-space");
  });

  it("tracks per-word errors so spelling hints can appear after more than three mistakes", () => {
    let state = createSession([sentence("s1", "Hi there.")]);

    state = typeText(state, "xxxx");

    expect(state.words[0]?.errorCount).toBe(4);
    expect(state.words[0]?.errorCount > 3).toBe(true);

    state = press(state, "BACKSPACE");
    expect(state.words[0]?.errorCount).toBe(4);
  });

  it("ignores punctuation typed after a complete word", () => {
    let state = createSession([sentence("s1", "Hi there.")]);

    state = typeText(state, "Hi,");

    expect(state.stats.wrongChars).toBe(0);
    expect(state.words[0]?.hadError).toBe(false);

    state = press(state, "SPACE");

    expect(state.stats.perfectWords).toBe(1);
    expect(state.stats.combo).toBe(1);
  });

  it("ignores empty space and empty backspace", () => {
    const state = createSession([sentence("s1", "Hi there.")]);

    expect(press(state, "SPACE")).toEqual(state);
    expect(press(state, "BACKSPACE")).toEqual(state);
  });
});

describe("sessionReducer sentence flow", () => {
  it("uses Enter to submit and advance, and finishes the level", () => {
    let state = createSession([sentence("s1", "Hi.")]);

    state = typeText(state, "Hi");
    state = press(state, "ENTER");

    expect(state.phase).toBe("sentence-correct");
    expect(state.words[0]?.status).toBe("correct");
    expect(state.stats.perfectWords).toBe(1);

    state = press(state, "ENTER");

    expect(state.phase).toBe("finished");
    expect(state.stats.finishedAt).not.toBeNull();
    expect(state.event).toBe("finished");
  });

  it("does not complete a middle word on Enter and resets combo", () => {
    let state = createSession([sentence("s1", "Hi there.")]);

    state = typeText(state, "Hi");
    state = press(state, "ENTER");

    expect(state.phase).toBe("typing");
    expect(state.words[0]?.status).toBe("error");
    expect(state.words[0]?.hadError).toBe(false);
    expect(state.words[0]?.errorCount).toBe(0);
    expect(state.stats.wrongSubmits).toBe(1);
    expect(state.stats.combo).toBe(0);

    state = typeText(state, "x");
    state = press(state, "ENTER");
    expect(state.stats.wrongSubmits).toBe(2);
  });

  it("moves through multiple sentences and accumulates stats", () => {
    let state = createSession([
      sentence("s1", "Hi."),
      sentence("s2", "Bye."),
    ]);

    state = typeText(state, "Hi");
    state = press(state, "SPACE");
    expect(state.phase).toBe("sentence-correct");

    state = press(state, "ENTER");
    expect(state.sentenceIndex).toBe(1);
    expect(state.phase).toBe("typing");
    expect(state.words[0]?.token.target).toBe("bye");
    expect(state.revealed).toBe(false);

    state = typeText(state, "Bye");
    state = press(state, "SPACE");
    expect(state.phase).toBe("sentence-correct");

    state = press(state, "ENTER");
    expect(state.phase).toBe("finished");
    expect(state.stats.perfectWords).toBe(2);
    expect(state.stats.totalWords).toBe(2);
    expect(state.stats.maxCombo).toBe(2);
  });

  it("resets the whole level", () => {
    let state = createSession([sentence("s1", "Hi.")]);
    state = typeText(state, "Hx");
    state = press(state, "REVEAL");
    state = press(state, "RESET_LEVEL");

    expect(state.phase).toBe("typing");
    expect(state.stats.correctChars).toBe(0);
    expect(state.stats.wrongChars).toBe(0);
    expect(state.stats.revealCount).toBe(0);
    expect(state.revealed).toBe(false);
    expect(state.words[0]?.typed).toBe("");
  });
});

describe("reveal penalty", () => {
  it("does not count Perfect words and caps the rank at A", () => {
    let state = createSession([sentence("s1", "Hi.")]);

    state = press(state, "REVEAL");
    expect(state.revealed).toBe(true);
    expect(state.stats.revealCount).toBe(1);
    expect(state.stats.combo).toBe(0);

    state = typeText(state, "Hi");
    state = press(state, "SPACE");
    expect(state.stats.perfectWords).toBe(0);
    expect(state.stats.combo).toBe(0);

    state = press(state, "ENTER");
    expect(state.phase).toBe("finished");

    const result = buildLevelResult(state.stats);
    expect(result.accuracy).toBe(100);
    expect(result.rank).toBe("A");
  });
});
