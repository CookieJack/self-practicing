import { describe, expect, it } from "vitest";
import type { SessionStats } from "./types";
import {
  buildLevelResult,
  computeAccuracy,
  computeRank,
  computeWpm,
} from "./scoring";

function stats(overrides: Partial<SessionStats> = {}): SessionStats {
  return {
    correctChars: 0,
    wrongChars: 0,
    perfectWords: 0,
    totalWords: 10,
    wrongSubmits: 0,
    revealCount: 0,
    combo: 0,
    maxCombo: 0,
    startedAt: 0,
    finishedAt: 60_000,
    ...overrides,
  };
}

describe("computeAccuracy", () => {
  it("returns 0 without keystrokes", () => {
    expect(computeAccuracy(stats())).toBe(0);
  });

  it("computes percentage from correct and wrong characters", () => {
    expect(
      computeAccuracy(stats({ correctChars: 98, wrongChars: 2 })),
    ).toBe(98);
    expect(
      computeAccuracy(stats({ correctChars: 8, wrongChars: 2 })),
    ).toBe(80);
  });
});

describe("computeWpm", () => {
  it("returns 0 for no duration", () => {
    expect(computeWpm(stats({ correctChars: 250 }), 0)).toBe(0);
  });

  it("computes words per minute using five characters per word", () => {
    expect(computeWpm(stats({ correctChars: 250 }), 60_000)).toBe(50);
    expect(computeWpm(stats({ correctChars: 300 }), 90_000)).toBe(40);
  });
});

describe("computeRank", () => {
  it("matches the rating thresholds", () => {
    expect(
      computeRank(
        stats({
          correctChars: 98,
          wrongChars: 2,
          perfectWords: 9,
          totalWords: 10,
        }),
      ),
    ).toBe("SSS");

    expect(
      computeRank(
        stats({
          correctChars: 96,
          wrongChars: 4,
          perfectWords: 8,
          totalWords: 10,
        }),
      ),
    ).toBe("SS");

    expect(
      computeRank(
        stats({
          correctChars: 93,
          wrongChars: 7,
          perfectWords: 6,
          totalWords: 10,
        }),
      ),
    ).toBe("S");

    expect(
      computeRank(
        stats({ correctChars: 90, wrongChars: 10, perfectWords: 0 }),
      ),
    ).toBe("A");

    expect(
      computeRank(
        stats({ correctChars: 80, wrongChars: 20, perfectWords: 0 }),
      ),
    ).toBe("B");

    expect(
      computeRank(
        stats({ correctChars: 70, wrongChars: 30, perfectWords: 0 }),
      ),
    ).toBe("C");
  });

  it("caps the rank at A when the answer was revealed", () => {
    const perfectStats = stats({
      correctChars: 98,
      wrongChars: 2,
      perfectWords: 9,
      totalWords: 10,
      revealCount: 1,
    });

    expect(computeRank(perfectStats)).toBe("A");
  });
});

describe("buildLevelResult", () => {
  it("returns rounded accuracy, wpm, duration and counters", () => {
    const result = buildLevelResult(
      stats({
        correctChars: 249,
        wrongChars: 4,
        perfectWords: 8,
        totalWords: 10,
        maxCombo: 6,
        startedAt: 1_000,
        finishedAt: 61_000,
      }),
    );

    expect(result.accuracy).toBe(98.4);
    expect(result.wpm).toBe(49.8);
    expect(result.durationMs).toBe(60_000);
    expect(result.maxCombo).toBe(6);
    expect(result.perfectWords).toBe(8);
    expect(result.totalWords).toBe(10);
  });
});
