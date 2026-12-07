import type { KeyboardEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router";
import type { CoursePackDetail, Level } from "@typequest/shared";
import { ArrowLeft, Timer, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ComboBadge } from "@/features/practice/components/ComboBadge";
import { GrammarBreakdown } from "@/features/practice/components/GrammarBreakdown";
import { PracticeToolbar } from "@/features/practice/components/PracticeToolbar";
import { ResultDialog } from "@/features/practice/components/ResultDialog";
import { TypingArena } from "@/features/practice/components/TypingArena";
import { buildLevelResult } from "@/features/practice/engine/scoring";
import { normalizeWord } from "@/features/practice/engine/tokenize";
import type { LevelResult } from "@/features/practice/engine/types";
import { usePracticeSession } from "@/features/practice/hooks/usePracticeSession";
import { useSound } from "@/features/practice/hooks/useSound";
import { useSpeech } from "@/features/practice/hooks/useSpeech";
import { useSettings } from "@/features/settings/settings";
import { recordMistakes } from "@/features/review/mistakes";
import {
  getLevelRecord,
  saveLevelResult,
} from "@/features/progress/progress";
import { fetchCoursePack } from "@/lib/api";
import { formatDuration } from "@/lib/format";
import { useAsyncData } from "@/lib/use-async-data";

export function PracticePage() {
  const { packId, levelId } = useParams();
  const navigate = useNavigate();
  const query = useAsyncData(
    (signal) => fetchCoursePack(packId ?? "", signal),
    [packId],
  );

  if (!packId || !levelId) {
    return (
      <PracticeState
        title="关卡不存在"
        description="这个练习链接缺少课程或关卡信息。"
      />
    );
  }

  if (query.status === "loading") {
    return <PracticeState loading title="正在加载关卡…" />;
  }

  if (query.status === "error") {
    return (
      <PracticeState
        title="关卡加载失败"
        description={query.error}
        actionLabel="重试"
        onAction={query.retry}
      />
    );
  }

  const pack = query.data;
  const levelIndex = pack.levels.findIndex((level) => level.id === levelId);

  if (levelIndex < 0) {
    return (
      <PracticeState
        title="关卡不存在"
        description="返回课程页重新选择一个关卡吧。"
        actionLabel="返回课程"
        onAction={() => navigate(`/packs/${pack.id}`)}
      />
    );
  }

  if (
    levelIndex > 0 &&
    !getLevelRecord(pack.levels[levelIndex - 1]!.id)
  ) {
    return (
      <PracticeState
        title="关卡尚未解锁"
        description="先通关上一关，再来挑战这里。"
        actionLabel="返回课程"
        onAction={() => navigate(`/packs/${pack.id}`)}
      />
    );
  }

  return (
    <PracticeRunner
      key={levelId}
      pack={pack}
      level={pack.levels[levelIndex]!}
      levelIndex={levelIndex}
    />
  );
}

function PracticeRunner({
  pack,
  level,
  levelIndex,
}: {
  pack: CoursePackDetail;
  level: Level;
  levelIndex: number;
}) {
  const navigate = useNavigate();
  const { state, dispatch, reset } = usePracticeSession(level.sentences);
  const { settings, update } = useSettings();
  const speech = useSpeech(settings.voiceURI);
  const sound = useSound(settings.sound);
  const inputRef = useRef<HTMLInputElement>(null);
  const composingRef = useRef(false);
  const savedRef = useRef(false);
  const spokenSentenceRef = useRef<number | null>(null);
  const recordedMistakeSentenceRef = useRef<string | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [result, setResult] = useState<LevelResult | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);

  const currentSentence = state.sentences[state.sentenceIndex];
  const nextLevel = pack.levels[levelIndex + 1] ?? null;
  const totalSentences = state.sentences.length;
  const isLastSentence = state.sentenceIndex >= totalSentences - 1;
  const completedSentences =
    state.sentenceIndex +
    (state.phase === "sentence-correct" || state.phase === "finished" ? 1 : 0);
  const progressPercent =
    totalSentences > 0
      ? Math.min(100, (completedSentences / totalSentences) * 100)
      : 0;
  const elapsedMs = state.stats.startedAt
    ? Math.max(0, (state.stats.finishedAt ?? now) - state.stats.startedAt)
    : 0;
  const sentencePerfect =
    state.words.length > 0 &&
    state.words.every((word) => !word.hadError) &&
    !state.revealed;

  useEffect(() => {
    if (state.phase === "finished") {
      return;
    }
    const timer = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(timer);
  }, [state.phase]);

  useEffect(() => {
    if (state.phase !== "finished") {
      if (savedRef.current) {
        savedRef.current = false;
        setResult(null);
        setIsNewBest(false);
      }
      return;
    }

    if (savedRef.current) {
      return;
    }

    savedRef.current = true;
    const levelResult = buildLevelResult(state.stats);
    const outcome = saveLevelResult(level.id, levelResult);
    setResult(levelResult);
    setIsNewBest(outcome.isNewBest);
  }, [state.phase, state.stats, level.id]);

  useEffect(() => {
    if (state.phase === "finished") {
      inputRef.current?.blur();
      return;
    }
    inputRef.current?.focus();
  }, [state.sentenceIndex, state.phase]);

  useEffect(() => {
    if (state.event === "word-complete") {
      sound.word();
      if (state.stats.combo > 0 && state.stats.combo % 5 === 0) {
        sound.combo();
      }
    } else if (state.event === "sentence-complete") {
      sound.sentence();
    } else if (
      state.event === "wrong-space" ||
      state.event === "wrong-enter"
    ) {
      sound.error();
    } else if (state.event === "finished") {
      sound.finish();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.eventId]);

  useEffect(() => {
    if (!settings.speakOnNewSentence) {
      return;
    }
    if (spokenSentenceRef.current === state.sentenceIndex) {
      return;
    }

    const sentence = state.sentences[state.sentenceIndex];
    if (!sentence) {
      return;
    }

    const timer = window.setTimeout(() => {
      spokenSentenceRef.current = state.sentenceIndex;
      speech.speak(sentence.english);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [
    state.sentenceIndex,
    settings.speakOnNewSentence,
    speech,
    state.sentences,
  ]);

  useEffect(() => {
    if (state.phase !== "sentence-correct" || !currentSentence) {
      return;
    }
    if (recordedMistakeSentenceRef.current === currentSentence.id) {
      return;
    }

    recordedMistakeSentenceRef.current = currentSentence.id;
    recordMistakes({
      packId: pack.id,
      packTitle: pack.title,
      levelId: level.id,
      levelTitle: level.title,
      levelNumber: levelIndex + 1,
      difficulty: level.difficulty,
      sentence: currentSentence,
      words: state.words,
    });
  }, [
    state.phase,
    state.words,
    currentSentence,
    pack.id,
    level.id,
  ]);

  const speakCurrent = useCallback(() => {
    if (currentSentence) {
      speech.speak(currentSentence.english);
    }
  }, [currentSentence, speech]);

  const focusInput = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  const handleSpeak = () => {
    speakCurrent();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleReveal = () => {
    if (state.phase === "typing" && !state.revealed) {
      dispatch({ type: "REVEAL" });
    }
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleToggleSound = () => {
    update({ sound: !settings.sound });
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleToggleAutoSpeak = () => {
    const next = !settings.speakOnNewSentence;
    update({ speakOnNewSentence: next });

    if (next) {
      spokenSentenceRef.current = state.sentenceIndex;
      speakCurrent();
    }

    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSelectVoice = (voiceURI: string) => {
    const next = voiceURI || null;
    const previewVoiceURI = voiceURI || speech.voices[0]?.voiceURI;

    update({ voiceURI: next });
    spokenSentenceRef.current = state.sentenceIndex;

    if (currentSentence && previewVoiceURI) {
      speech.speak(currentSentence.english, previewVoiceURI);
    }

    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const selectedVoiceURI =
    settings.voiceURI &&
    speech.voices.some((voice) => voice.voiceURI === settings.voiceURI)
      ? settings.voiceURI
      : "";

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || composingRef.current) {
      return;
    }

    const hasModifier = event.ctrlKey || event.metaKey;

    if (hasModifier && event.key === "'") {
      event.preventDefault();
      speakCurrent();
      return;
    }

    if (hasModifier && event.key === ";") {
      event.preventDefault();
      if (state.phase === "typing" && !state.revealed) {
        dispatch({ type: "REVEAL" });
      }
      return;
    }

    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (state.phase === "finished") {
      return;
    }

    if (state.phase === "sentence-correct") {
      if (event.key === "Enter") {
        event.preventDefault();
        dispatch({ type: "ENTER" });
      }
      return;
    }

    if (event.key === "Backspace") {
      event.preventDefault();
      dispatch({ type: "BACKSPACE" });
      return;
    }

    if (event.key === " ") {
      event.preventDefault();
      const word = state.words[state.activeWordIndex];
      if (
        word &&
        word.typed.length > 0 &&
        normalizeWord(word.typed) !== word.token.target
      ) {
        sound.error();
      }
      dispatch({ type: "SPACE" });
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      dispatch({ type: "ENTER" });
      return;
    }

    if (event.key.length === 1) {
      event.preventDefault();
      const word = state.words[state.activeWordIndex];
      if (word) {
        const expected = word.token.target[word.typed.length];
        if (expected && event.key.toLocaleLowerCase() === expected) {
          sound.click();
        } else {
          sound.error();
        }
      }
      dispatch({ type: "TYPE_CHAR", char: event.key });
    }
  };

  const handleCompositionStart = () => {
    composingRef.current = true;
  };

  const handleCompositionEnd = () => {
    composingRef.current = false;
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleRetry = () => {
    spokenSentenceRef.current = null;
    recordedMistakeSentenceRef.current = null;
    reset();
    window.requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleBack = () => navigate(`/packs/${pack.id}`);

  const handleNext = () => {
    if (nextLevel) {
      navigate(`/practice/${pack.id}/${nextLevel.id}`);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-arena text-paper">
      <header className="border-b border-paper/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-paper/15 px-2.5 py-1.5 text-xs font-bold text-paper/70 transition hover:border-paper/30 hover:text-paper"
          >
            <ArrowLeft className="size-3.5" />
            返回
          </button>

          <div className="min-w-0 flex-1">
            <p className="truncate text-[10px] font-black tracking-[0.16em] text-paper/35">
              {pack.title} · Lv.{levelIndex + 1} · {level.difficulty}
            </p>
            <p className="truncate text-sm font-black">{level.title}</p>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-lg border border-paper/10 px-2.5 py-1.5 text-xs font-bold text-paper/60">
            <Timer className="size-3.5" />
            {formatDuration(elapsedMs)}
          </div>

          <ComboBadge combo={state.stats.combo} />
        </div>
        <div className="h-1 bg-paper/10">
          <div
            className="h-full bg-flame transition-[width] duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <main
        className="dot-grid flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6 sm:py-10"
        onClick={focusInput}
      >
        <div className="w-full max-w-4xl">
          <div className="mb-4 flex items-center justify-between text-[11px] font-bold text-paper/35">
            <span>
              第 {state.sentenceIndex + 1} / {totalSentences} 句
            </span>
            <span className="hidden sm:inline">电脑键盘体验最佳</span>
          </div>

          <section className="rounded-card border-2 border-paper/15 bg-paper/[0.04] p-5 sm:p-7">
            <p className="text-center text-[10px] font-black tracking-[0.22em] text-paper/30">
              看中文 · 敲英文
            </p>
            <p className="mx-auto mt-3 max-w-2xl text-center text-[clamp(1.35rem,3.2vw,1.9rem)] font-black leading-relaxed text-paper">
              {currentSentence?.chinese}
            </p>
            {state.revealed && currentSentence ? (
              <p className="mt-3 text-center font-mono text-xs text-paper/40 sm:text-sm">
                {currentSentence.english}
              </p>
            ) : null}
          </section>

          <section className="mt-6 rounded-card border-2 border-paper/15 bg-arena/80 p-4 shadow-[0_0_70px_rgba(255,90,31,0.09)] sm:mt-8 sm:p-8">
            <TypingArena
              state={state}
              inputRef={inputRef}
              onKeyDown={handleKeyDown}
              onCompositionStart={handleCompositionStart}
              onCompositionEnd={handleCompositionEnd}
              onFocusRequest={focusInput}
            />

            {state.phase === "sentence-correct" ? (
              <div className="mt-6 flex animate-pop-in flex-col items-center gap-1.5 rounded-xl border-2 border-lime/50 bg-lime/10 px-4 py-4 text-center">
                <p className="text-xl font-black text-lime">
                  {sentencePerfect ? "PERFECT!" : "完成！"}
                </p>
                <p className="text-xs font-bold text-paper/55">
                  按{" "}
                  <kbd className="rounded border border-paper/25 px-1.5 py-0.5 font-mono text-[10px]">
                    Enter
                  </kbd>{" "}
                  {isLastSentence ? "查看结算" : "进入下一句"}
                </p>
              </div>
            ) : null}
          </section>

          {state.phase === "sentence-correct" && currentSentence?.grammar ? (
            <GrammarBreakdown
              grammar={currentSentence.grammar}
              english={currentSentence.english}
            />
          ) : null}

          <div className="mt-6 flex justify-center">
            <PracticeToolbar
              speechSupported={speech.supported}
              revealed={state.revealed}
              revealDisabled={state.phase !== "typing"}
              soundEnabled={settings.sound}
              speakOnNewSentence={settings.speakOnNewSentence}
              voices={speech.voices}
              selectedVoiceURI={selectedVoiceURI}
              onSpeak={handleSpeak}
              onReveal={handleReveal}
              onToggleSound={handleToggleSound}
              onToggleAutoSpeak={handleToggleAutoSpeak}
              onSelectVoice={handleSelectVoice}
            />
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-3 text-[11px] font-bold text-paper/30">
            <span className="inline-flex items-center gap-1">
              <Zap className="size-3.5" />
              一次敲对才算 Perfect
            </span>
            <span className="inline-flex items-center gap-1">
              <Trophy className="size-3.5" />
              显示答案后最高只能拿 A
            </span>
          </div>
        </div>
      </main>

      {result ? (
        <ResultDialog
          open={state.phase === "finished"}
          result={result}
          levelTitle={`Lv.${levelIndex + 1} · ${level.title} · ${level.difficulty}`}
          isNewBest={isNewBest}
          hasNext={Boolean(nextLevel)}
          onRetry={handleRetry}
          onNext={handleNext}
          onBack={handleBack}
        />
      ) : null}
    </div>
  );
}

function PracticeState({
  title,
  description,
  actionLabel,
  onAction,
  loading = false,
}: {
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  loading?: boolean;
}) {
  return (
    <div className="grid min-h-dvh place-items-center bg-arena p-6 text-paper">
      <div className="w-full max-w-md rounded-card border-2 border-paper/15 bg-paper/5 p-8 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-xl border-2 border-lime bg-lime text-sm font-black text-ink">
          TQ
        </div>
        <p className="mt-5 text-xl font-black">{title}</p>
        {description ? (
          <p className="mt-2 text-sm text-paper/50">{description}</p>
        ) : null}
        {loading ? (
          <div className="mx-auto mt-5 h-1.5 w-32 overflow-hidden rounded-full bg-paper/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-flame" />
          </div>
        ) : null}
        {actionLabel && onAction ? (
          <Button variant="lime" className="mt-6" onClick={onAction}>
            {actionLabel}
          </Button>
        ) : null}
        <a
          href="/"
          className="mt-4 block text-xs font-bold text-paper/40 transition hover:text-paper"
        >
          返回首页
        </a>
      </div>
    </div>
  );
}
