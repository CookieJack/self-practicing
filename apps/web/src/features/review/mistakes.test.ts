import { describe, expect, it } from "vitest";
import type { SessionWord } from "@/features/practice/engine/types";
import {
  applyReviewMistake,
  applyReviewSuccess,
  buildCloze,
  emptyMistakeState,
  mergeMistakeRecord,
  pruneMistakes,
  shouldRecordMistake,
  sortMistakes,
  splitAroundWord,
} from "./mistakes";

const sentence = {
  id: "daily-basics-l1-s1",
  chinese: "嗨，我是莉莉。",
  english: "Hi, I'm Lily.",
};

function input(word: string, wrongCount: number, at = "2026-01-01T00:00:00.000Z") {
  return {
    word,
    display: word,
    wrongCount,
    lastMistakeAt: at,
    packId: "daily-basics",
    levelId: "daily-basics-l1",
    sentence,
  };
}

function sessionWord(errorCount: number): SessionWord {
  return {
    token: { text: "Hi", target: "hi", suffix: "" },
    typed: "Hi",
    status: "correct",
    hadError: errorCount > 0,
    errorCount,
  };
}

describe("shouldRecordMistake", () => {
  it("only records words with more than three errors", () => {
    expect(shouldRecordMistake(sessionWord(3))).toBe(false);
    expect(shouldRecordMistake(sessionWord(4))).toBe(true);
  });
});

describe("mergeMistakeRecord", () => {
  it("accumulates wrong counts and updates the example", () => {
    let state = emptyMistakeState();
    state = mergeMistakeRecord(state, input("i'm", 2));
    state = mergeMistakeRecord(
      state,
      input("i'm", 3, "2026-01-02T00:00:00.000Z"),
    );

    expect(state.words["i'm"]?.wrongCount).toBe(5);
    expect(state.words["i'm"]?.lastMistakeAt).toBe(
      "2026-01-02T00:00:00.000Z",
    );
  });
});

describe("review streak", () => {
  it("increments consecutive review errors and resets on success", () => {
    const record = {
      ...input("i'm", 4),
      wrongCount: 4,
      reviewStreak: 0,
      sentenceId: sentence.id,
      chinese: sentence.chinese,
      english: sentence.english,
    };

    const failed = applyReviewMistake(record, "2026-02-01T00:00:00.000Z");
    expect(failed.reviewStreak).toBe(1);
    expect(failed.wrongCount).toBe(5);

    const failedAgain = applyReviewMistake(failed);
    expect(failedAgain.reviewStreak).toBe(2);

    const recovered = applyReviewSuccess(failedAgain);
    expect(recovered.reviewStreak).toBe(0);
  });
});

describe("sortMistakes", () => {
  it("sorts by wrong count then latest time", () => {
    const records = [
      {
        ...input("one", 2),
        wrongCount: 2,
        lastMistakeAt: "2026-01-01T00:00:00.000Z",
      },
      {
        ...input("two", 4),
        wrongCount: 4,
        lastMistakeAt: "2026-01-01T00:00:00.000Z",
      },
      {
        ...input("three", 2),
        wrongCount: 2,
        lastMistakeAt: "2026-01-03T00:00:00.000Z",
      },
    ].map(({ word, display, wrongCount, lastMistakeAt, packId, levelId, sentence }) => ({
      word,
      display,
      wrongCount,
      lastMistakeAt,
      packId,
      levelId,
      sentenceId: sentence.id,
      chinese: sentence.chinese,
      english: sentence.english,
    }));

    expect(sortMistakes(records).map((record) => record.word)).toEqual([
      "two",
      "three",
      "one",
    ]);
  });
});

describe("pruneMistakes", () => {
  it("drops the oldest records beyond the limit", () => {
    let state = emptyMistakeState();
    state = mergeMistakeRecord(state, input("old", 1, "2026-01-01T00:00:00.000Z"));
    state = mergeMistakeRecord(state, input("new", 1, "2026-01-02T00:00:00.000Z"));

    const pruned = pruneMistakes(state, 1);
    expect(Object.keys(pruned.words)).toEqual(["new"]);
  });
});

describe("buildCloze", () => {
  it("replaces the first whole-word occurrence", () => {
    expect(buildCloze("Hi, I'm Lily.", "I'm")).toBe("Hi, ____ Lily.");
    expect(buildCloze("Do you do it?", "do")).toBe("____ you do it?");
  });

  it("does not replace inside a larger word", () => {
    expect(buildCloze("I am doing it.", "do")).toBe("I am doing it.");
  });

  it("returns the original sentence when the word is absent", () => {
    expect(buildCloze("Hello there.", "goodbye")).toBe("Hello there.");
  });
});

describe("splitAroundWord", () => {
  it("splits the sentence around the target word", () => {
    expect(splitAroundWord("Hi, I'm Lily.", "i'm")).toEqual([
      "Hi, ",
      "I'm",
      " Lily.",
    ]);
    expect(splitAroundWord("Hello.", "missing")).toEqual(["Hello.", null, ""]);
  });

  it("does not highlight a word inside a larger word", () => {
    expect(splitAroundWord("I am doing it.", "do")).toEqual([
      "I am doing it.",
      null,
      "",
    ]);
  });
});
