import {
  isPrintableChar,
  isTrailingPunctuation,
  normalizeWord,
  tokenizeSentence,
} from "./tokenize";
import type {
  SessionAction,
  SessionEvent,
  SessionSentence,
  SessionState,
  SessionStats,
  SessionWord,
} from "./types";

function createWords(english: string): SessionWord[] {
  return tokenizeSentence(english).map((token, index) => ({
    token,
    typed: "",
    status: index === 0 ? "active" : "pending",
    hadError: false,
    errorCount: 0,
  }));
}

function countWords(sentences: SessionSentence[]): number {
  return sentences.reduce(
    (total, sentence) => total + tokenizeSentence(sentence.english).length,
    0,
  );
}

function createStats(totalWords: number): SessionStats {
  return {
    correctChars: 0,
    wrongChars: 0,
    perfectWords: 0,
    totalWords,
    wrongSubmits: 0,
    revealCount: 0,
    combo: 0,
    maxCombo: 0,
    startedAt: null,
    finishedAt: null,
  };
}

function nextEvent(state: SessionState, event: SessionEvent): SessionState {
  return { ...state, event, eventId: state.eventId + 1 };
}

export function createSession(input: SessionSentence[]): SessionState {
  const sentences = input.filter(
    (sentence) => sentence.english.trim().length > 0,
  );

  if (sentences.length === 0) {
    return {
      sentences: [],
      sentenceIndex: 0,
      words: [],
      activeWordIndex: 0,
      phase: "finished",
      revealed: false,
      stats: createStats(0),
      event: "finished",
      eventId: 0,
    };
  }

  return {
    sentences,
    sentenceIndex: 0,
    words: createWords(sentences[0]!.english),
    activeWordIndex: 0,
    phase: "typing",
    revealed: false,
    stats: createStats(countWords(sentences)),
    event: "none",
    eventId: 0,
  };
}

function completeActiveWord(state: SessionState): SessionState {
  const index = state.activeWordIndex;
  const word = state.words[index];

  if (!word || word.status === "correct") {
    return state;
  }

  const perfect = !word.hadError && !state.revealed;
  const combo = perfect ? state.stats.combo + 1 : 0;
  const words = state.words.map((item, itemIndex) =>
    itemIndex === index ? { ...item, status: "correct" as const } : item,
  );
  const nextIndex = index + 1;
  const hasNext = nextIndex < words.length;

  if (hasNext) {
    words[nextIndex] = { ...words[nextIndex]!, status: "active" };
  }

  return {
    ...state,
    words,
    activeWordIndex: hasNext ? nextIndex : words.length,
    phase: hasNext ? "typing" : "sentence-correct",
    stats: {
      ...state.stats,
      perfectWords: state.stats.perfectWords + (perfect ? 1 : 0),
      combo,
      maxCombo: Math.max(state.stats.maxCombo, combo),
    },
    event: hasNext ? "word-complete" : "sentence-complete",
    eventId: state.eventId + 1,
  };
}

function advanceSentence(state: SessionState): SessionState {
  const nextIndex = state.sentenceIndex + 1;

  if (nextIndex >= state.sentences.length) {
    return {
      ...state,
      phase: "finished",
      stats: {
        ...state.stats,
        finishedAt: state.stats.finishedAt ?? Date.now(),
      },
      event: "finished",
      eventId: state.eventId + 1,
    };
  }

  return {
    ...state,
    sentenceIndex: nextIndex,
    words: createWords(state.sentences[nextIndex]!.english),
    activeWordIndex: 0,
    phase: "typing",
    revealed: false,
    event: "none",
    eventId: state.eventId + 1,
  };
}

function wrongSubmit(
  state: SessionState,
  event: SessionEvent,
  markHadError: boolean,
): SessionState {
  const index = state.activeWordIndex;
  const words = state.words.map((word, wordIndex) =>
    wordIndex === index
      ? {
          ...word,
          status: "error" as const,
          hadError: word.hadError || markHadError,
          errorCount:
            word.errorCount + (event === "wrong-space" ? 1 : 0),
        }
      : word,
  );

  return {
    ...state,
    words,
    stats: {
      ...state.stats,
      wrongSubmits: state.stats.wrongSubmits + 1,
      combo: 0,
    },
    event,
    eventId: state.eventId + 1,
  };
}

function handleTypeChar(state: SessionState, char: string): SessionState {
  if (state.phase !== "typing" || !isPrintableChar(char)) {
    return state;
  }

  const index = state.activeWordIndex;
  const word = state.words[index];

  if (!word || word.status === "correct") {
    return state;
  }

  if (
    word.typed.length >= word.token.target.length &&
    isTrailingPunctuation(char)
  ) {
    return state;
  }

  const expected = word.token.target[word.typed.length];
  const isCorrect =
    expected !== undefined && char.toLocaleLowerCase() === expected;
  const typed = word.typed + char;

  const words = state.words.map((item, itemIndex) =>
    itemIndex === index
      ? {
          ...item,
          typed,
          status: isCorrect ? ("active" as const) : ("error" as const),
          hadError: item.hadError || !isCorrect,
          errorCount: item.errorCount + (isCorrect ? 0 : 1),
        }
      : item,
  );

  return {
    ...state,
    words,
    stats: {
      ...state.stats,
      correctChars: state.stats.correctChars + (isCorrect ? 1 : 0),
      wrongChars: state.stats.wrongChars + (isCorrect ? 0 : 1),
      combo: isCorrect ? state.stats.combo : 0,
      startedAt: state.stats.startedAt ?? Date.now(),
    },
    event: "none",
    eventId: state.eventId + 1,
  };
}

function handleBackspace(state: SessionState): SessionState {
  if (state.phase !== "typing") {
    return state;
  }

  const index = state.activeWordIndex;
  const word = state.words[index];

  if (!word || word.typed.length === 0) {
    return state;
  }

  const words = state.words.map((item, itemIndex) =>
    itemIndex === index
      ? {
          ...item,
          typed: item.typed.slice(0, -1),
          status: "active" as const,
        }
      : item,
  );

  return {
    ...state,
    words,
    event: "none",
    eventId: state.eventId + 1,
  };
}

function handleSpace(state: SessionState): SessionState {
  if (state.phase !== "typing") {
    return state;
  }

  const word = state.words[state.activeWordIndex];

  if (!word || word.typed.length === 0) {
    return state;
  }

  if (normalizeWord(word.typed) === word.token.target) {
    return completeActiveWord(state);
  }

  return wrongSubmit(state, "wrong-space", true);
}

function handleEnter(state: SessionState): SessionState {
  if (state.phase === "finished") {
    return state;
  }

  if (state.phase === "sentence-correct") {
    return advanceSentence(state);
  }

  const activeIndex = state.activeWordIndex;
  const activeWord = state.words[activeIndex];
  const isLastWord = activeIndex === state.words.length - 1;

  let working = state;

  if (
    activeWord &&
    isLastWord &&
    activeWord.typed.length > 0 &&
    normalizeWord(activeWord.typed) === activeWord.token.target
  ) {
    working = completeActiveWord(state);
  }

  if (working.phase === "sentence-correct") {
    return working;
  }

  if (working.words.every((word) => word.status === "correct")) {
    return {
      ...working,
      phase: "sentence-correct",
      event: "sentence-complete",
      eventId: working.eventId + 1,
    };
  }

  return wrongSubmit(working, "wrong-enter", false);
}

function handleReveal(state: SessionState): SessionState {
  if (state.phase !== "typing" || state.revealed) {
    return state;
  }

  return {
    ...state,
    revealed: true,
    stats: {
      ...state.stats,
      revealCount: state.stats.revealCount + 1,
      combo: 0,
    },
    event: "reveal",
    eventId: state.eventId + 1,
  };
}

export function sessionReducer(
  state: SessionState,
  action: SessionAction,
): SessionState {
  switch (action.type) {
    case "TYPE_CHAR":
      return handleTypeChar(state, action.char);
    case "BACKSPACE":
      return handleBackspace(state);
    case "SPACE":
      return handleSpace(state);
    case "ENTER":
      return handleEnter(state);
    case "REVEAL":
      return handleReveal(state);
    case "RESET_LEVEL":
      return createSession(state.sentences);
    default:
      return state;
  }
}
