import type { Token } from "./types";

const WORD_PATTERN = /^([A-Za-z0-9'-]+)(.*)$/;
const TRAILING_PUNCTUATION = /[.,!?;:"'”’)\]]+$/;

export function normalizeWord(raw: string): string {
  return raw
    .trim()
    .toLocaleLowerCase()
    .replace(TRAILING_PUNCTUATION, "");
}

export function tokenizeWord(raw: string): Token {
  const match = WORD_PATTERN.exec(raw);

  if (!match) {
    return {
      text: raw,
      target: normalizeWord(raw),
      suffix: "",
    };
  }

  const [, text = "", suffix = ""] = match;

  return {
    text,
    target: normalizeWord(text),
    suffix,
  };
}

export function tokenizeSentence(english: string): Token[] {
  return english
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(tokenizeWord)
    .filter((token) => token.target.length > 0);
}

export function isPrintableChar(char: string): boolean {
  return char.length === 1 && /^[\x20-\x7e]$/.test(char);
}

export function isTrailingPunctuation(char: string): boolean {
  return /^[.,!?;:"'”’)\]]$/.test(char);
}
