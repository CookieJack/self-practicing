import type { KeyboardEvent, RefObject } from "react";
import { Lightbulb } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SessionState, SessionWord } from "../engine/types";

interface TypingArenaProps {
  state: SessionState;
  inputRef: RefObject<HTMLInputElement | null>;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onFocusRequest: () => void;
}

function WordSlot({
  word,
  isActive,
}: {
  word: SessionWord;
  isActive: boolean;
}) {
  const isCorrect = word.status === "correct";
  const isError = word.status === "error";
  const text = isCorrect ? word.token.text : word.typed;

  return (
    <span className="inline-flex items-baseline">
      <span
        className={cn(
          "relative inline-block border-b-2 px-0.5 transition-colors duration-150",
          isCorrect
            ? "border-lime/50 text-paper"
            : isActive
              ? "border-flame text-paper"
              : "border-paper/20 text-paper/20",
          isError && "border-red-400 text-red-400",
        )}
        style={{ minWidth: `${Math.max(2, word.token.target.length)}ch` }}
      >
        <span
          key={`${word.typed}-${word.status}`}
          className={cn("inline-block", isError && "animate-shake")}
        >
          {text || "\u00a0"}
        </span>
        {isActive ? (
          <span className="animate-caret ml-0.5 inline-block h-[0.8em] w-[2px] bg-flame align-baseline" />
        ) : null}
      </span>
      {word.token.suffix ? (
        <span
          className={cn(
            "ml-0.5 text-paper/30",
            isCorrect && "text-paper/45",
          )}
        >
          {word.token.suffix}
        </span>
      ) : null}
    </span>
  );
}

export function TypingArena({
  state,
  inputRef,
  onKeyDown,
  onCompositionStart,
  onCompositionEnd,
  onFocusRequest,
}: TypingArenaProps) {
  const activeWord = state.words[state.activeWordIndex];
  const spellingHint =
    state.phase === "typing" &&
    !state.revealed &&
    activeWord &&
    activeWord.errorCount > 3
      ? activeWord.token.text
      : null;

  return (
    <div
      className="relative cursor-text"
      onClick={onFocusRequest}
      role="presentation"
    >
      <div className="flex flex-wrap items-baseline justify-center gap-x-4 gap-y-3 py-3 font-mono text-[clamp(2rem,6vw,3.5rem)] font-bold leading-none">
        {state.words.map((word, index) => (
          <WordSlot
            key={index}
            word={word}
            isActive={
              index === state.activeWordIndex && state.phase === "typing"
            }
          />
        ))}
      </div>

      {spellingHint ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-4 flex justify-center"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-lime/40 bg-lime/10 px-3 py-1.5 text-xs font-bold text-lime">
            <Lightbulb className="size-3.5" />
            正确拼写
            <span className="font-mono text-sm font-black">
              {spellingHint}
            </span>
          </span>
        </div>
      ) : null}

      <input
        ref={inputRef}
        type="text"
        lang="en"
        inputMode="text"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
        spellCheck={false}
        aria-label="输入英文句子"
        className="absolute inset-0 h-full w-full cursor-text opacity-0 focus:outline-none"
        onKeyDown={onKeyDown}
        onCompositionStart={onCompositionStart}
        onCompositionEnd={onCompositionEnd}
        onPaste={(event) => event.preventDefault()}
        onDoubleClick={(event) => event.preventDefault()}
      />
    </div>
  );
}
