import { describe, expect, it } from "vitest";
import { normalizeWord, tokenizeSentence, tokenizeWord } from "./tokenize";

describe("normalizeWord", () => {
  it("lowercases and removes trailing punctuation", () => {
    expect(normalizeWord("Me,")).toBe("me");
    expect(normalizeWord("size?")).toBe("size");
    expect(normalizeWord("I'M")).toBe("i'm");
  });

  it("keeps inner apostrophes and hyphens", () => {
    expect(normalizeWord("don't")).toBe("don't");
    expect(normalizeWord("five-minute")).toBe("five-minute");
  });
});

describe("tokenizeSentence", () => {
  it("splits words and keeps trailing punctuation as suffix", () => {
    const tokens = tokenizeSentence("Hi, I'm Lily. Nice to meet you.");

    expect(tokens.map((token) => token.target)).toEqual([
      "hi",
      "i'm",
      "lily",
      "nice",
      "to",
      "meet",
      "you",
    ]);
    expect(tokens[0]).toMatchObject({ text: "Hi", suffix: "," });
    expect(tokens[1]).toMatchObject({ text: "I'm", suffix: "" });
    expect(tokens[2]).toMatchObject({ text: "Lily", suffix: "." });
    expect(tokens[6]?.suffix).toBe(".");
  });

  it("handles hyphenated words", () => {
    const tokens = tokenizeSentence("It's only a five-minute walk from here.");

    expect(tokens[3]?.target).toBe("five-minute");
    expect(tokens[6]?.suffix).toBe(".");
  });

  it("handles Wi-Fi and question marks", () => {
    const tokens = tokenizeSentence("What is the Wi-Fi password?");

    expect(tokens[3]).toMatchObject({ text: "Wi-Fi", target: "wi-fi" });
    expect(tokens[4]?.suffix).toBe("?");
  });

  it("splits repeated whitespace", () => {
    const tokens = tokenizeSentence("  Let's   keep in touch.  ");
    expect(tokens.map((token) => token.target)).toEqual([
      "let's",
      "keep",
      "in",
      "touch",
    ]);
  });
});

describe("tokenizeWord", () => {
  it("returns an empty target for pure punctuation", () => {
    expect(tokenizeWord("...")).toMatchObject({
      text: "...",
      target: "",
      suffix: "",
    });
  });

  it("drops pure punctuation tokens from a sentence", () => {
    expect(
      tokenizeSentence("Hi ... there.").map((token) => token.target),
    ).toEqual(["hi", "there"]);
  });
});
