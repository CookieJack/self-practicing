import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Lightbulb,
  RotateCcw,
  Trophy,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { normalizeWord } from "@/features/practice/engine/tokenize";
import { useSpeech } from "@/features/practice/hooks/useSpeech";
import type { MistakeWordRecord } from "@/features/review/mistakes";
import {
  buildCloze,
  getMistakes,
  recordReviewMistake,
  recordReviewSuccess,
} from "@/features/review/mistakes";
import { useSettings } from "@/features/settings/settings";

export function ReviewPlayPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const levelFilter = searchParams.get("level");
  const wordFilter = searchParams.get("word");
  const backTo = levelFilter
    ? `/review?level=${encodeURIComponent(levelFilter)}`
    : "/review";
  const { settings } = useSettings();
  const speech = useSpeech(settings.voiceURI);

  const loadRecords = () => {
    const all = getMistakes();

    if (wordFilter) {
      return all.filter((record) => record.word === wordFilter);
    }

    return levelFilter
      ? all.filter((record) => record.levelId === levelFilter)
      : all;
  };

  const [queue, setQueue] = useState<MistakeWordRecord[]>(loadRecords);
  const [phase, setPhase] = useState<"main" | "reinforce">("main");
  const [index, setIndex] = useState(0);
  const [retryQueue, setRetryQueue] = useState<MistakeWordRecord[]>([]);
  const [value, setValue] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [result, setResult] = useState<"idle" | "correct" | "wrong">(
    "idle",
  );
  const [revealed, setRevealed] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const record = queue[index];

  useEffect(() => {
    if (!finished) {
      inputRef.current?.focus();
    }
  }, [index, result, revealed, finished]);

  if (queue.length === 0) {
    return (
      <ReviewEmpty
        title={wordFilter ? "没有找到这个错词" : "错词本是空的"}
        description={
          wordFilter
            ? "它可能已经被移除，返回错词本看看其他单词。"
            : "先在练习中积累一些易错单词，再回来复习。"
        }
        onBack={() => navigate(backTo)}
      />
    );
  }

  if (finished) {
    return (
      <div className="grid min-h-dvh place-items-center bg-arena p-6 text-paper">
        <div className="w-full max-w-md rounded-card border-2 border-paper/15 bg-paper/5 p-8 text-center">
          <Trophy className="mx-auto size-10 text-lime" />
          <p className="mt-5 font-mono text-[10px] font-black tracking-[0.18em] text-paper/40">
            REVIEW COMPLETE
          </p>
          <h1 className="mt-2 text-3xl font-black">复习完成</h1>
          <p className="mt-2 text-sm text-paper/55">
            完成 {answeredCount} 题 · 答对 {correctCount} 次
          </p>
          <p className="mt-1 text-xs font-bold text-paper/35">
            {phase === "reinforce" ? "已包含强化轮" : "本轮完成"}
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-2">
            <Button
              variant="lime"
              onClick={() => {
                const next = loadRecords();
                setQueue(next);
                setPhase("main");
                setIndex(0);
                setRetryQueue([]);
                setValue("");
                setAttempts(0);
                setResult("idle");
                setRevealed(false);
                setUsedHint(false);
                setCorrectCount(0);
                setAnsweredCount(0);
                setFinished(false);
              }}
            >
              <RotateCcw className="size-4" />
              再练一遍
            </Button>
            <Button variant="outline" onClick={() => navigate(backTo)}>
              返回错词本
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (!record) {
    return null;
  }

  const cloze = buildCloze(record.english, record.display);
  const isAnswered = result === "correct" || revealed;

  const resetWord = () => {
    setValue("");
    setAttempts(0);
    setResult("idle");
    setRevealed(false);
    setUsedHint(false);
  };

  const advance = () => {
    const needsReinforce =
      phase === "main" && (attempts > 0 || usedHint);
    const nextRetry =
      needsReinforce &&
      !retryQueue.some((item) => item.word === record.word)
        ? [...retryQueue, record]
        : retryQueue;

    setAnsweredCount((count) => count + 1);

    if (index + 1 < queue.length) {
      setRetryQueue(nextRetry);
      setIndex((current) => current + 1);
      resetWord();
      return;
    }

    if (phase === "main" && nextRetry.length > 0) {
      setQueue(nextRetry);
      setRetryQueue([]);
      setPhase("reinforce");
      setIndex(0);
      resetWord();
      return;
    }

    setFinished(true);
  };

  const submit = () => {
    if (isAnswered) {
      advance();
      return;
    }

    if (normalizeWord(value) === record.word) {
      if (attempts === 0 && !usedHint) {
        recordReviewSuccess(record.word);
      }
      setResult("correct");
      setCorrectCount((count) => count + 1);
      return;
    }

    if (attempts === 0) {
      recordReviewMistake(record.word);
    }

    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    setResult("wrong");

    if (nextAttempts >= 3) {
      setRevealed(true);
      setUsedHint(true);
    }
  };

  const handleReveal = () => {
    if (attempts === 0 && !usedHint) {
      recordReviewMistake(record.word);
    }
    setRevealed(true);
    setUsedHint(true);
  };

  return (
    <div className="flex min-h-dvh flex-col bg-arena text-paper">
      <header className="border-b border-paper/10">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-3 px-4 py-3 sm:px-6">
          <Link
            to={backTo}
            className="inline-flex items-center gap-1.5 rounded-lg border border-paper/15 px-2.5 py-1.5 text-xs font-bold text-paper/70 transition hover:border-paper/30 hover:text-paper"
          >
            <ArrowLeft className="size-3.5" />
            错词本
          </Link>
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-black tracking-[0.16em] text-paper/35">
              MISTAKE SPELLING
            </p>
            <p className="truncate text-sm font-black">
              {phase === "reinforce"
                ? `强化 ${index + 1} / ${queue.length}`
                : `第 ${index + 1} / ${queue.length} 题`}
            </p>
          </div>
          <span className="rounded-full border border-lime/40 bg-lime/10 px-2.5 py-1 text-[10px] font-black text-lime">
            正确 {correctCount}
          </span>
        </div>
        <div className="h-1 bg-paper/10">
          <div
            className="h-full bg-flame transition-[width] duration-500"
            style={{ width: `${(index / queue.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="dot-grid flex flex-1 flex-col items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-2xl">
          {phase === "reinforce" ? (
            <div className="mb-3 rounded-xl border border-flame/40 bg-flame/10 px-4 py-2 text-center text-xs font-black text-flame">
              强化轮 · 刚才出错的 {queue.length} 个词再练一遍
            </div>
          ) : null}

          <section className="rounded-card border-2 border-paper/15 bg-paper/[0.04] p-5 sm:p-7">
            <p className="text-center text-[10px] font-black tracking-[0.22em] text-paper/30">
              看中文 · 补全单词
            </p>
            <p className="mx-auto mt-3 max-w-lg text-center text-[clamp(1.25rem,3vw,1.75rem)] font-black leading-relaxed">
              {record.chinese}
            </p>

            <p className="mt-6 text-center font-mono text-lg font-bold leading-relaxed text-paper/75">
              {isAnswered ? record.english : cloze}
            </p>

            <div className="mt-6">
              <input
                ref={inputRef}
                value={isAnswered ? record.display : value}
                onChange={(event) => {
                  if (!isAnswered) {
                    setValue(event.target.value);
                    if (result === "wrong") {
                      setResult("idle");
                    }
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    submit();
                  }
                }}
                readOnly={isAnswered}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                aria-label="输入缺失的单词"
                className="w-full rounded-xl border-2 border-paper/20 bg-paper/5 px-4 py-3 text-center font-mono text-xl font-bold text-paper outline-none transition focus:border-flame"
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Button onClick={submit}>
                {isAnswered ? "下一题" : "提交"}
                <ArrowRight className="size-4" />
              </Button>
              {!isAnswered ? (
                <>
                  <Button variant="outline" onClick={handleReveal}>
                    <Lightbulb className="size-4" />
                    显示答案
                  </Button>
                  <Button
                    variant="outline"
                    disabled={!speech.supported}
                    onClick={() => speech.speak(record.display)}
                  >
                    <Volume2 className="size-4" />
                    发音
                  </Button>
                </>
              ) : null}
            </div>

            {result === "correct" ? (
              <div className="mt-5 rounded-xl border border-lime/40 bg-lime/10 px-4 py-3 text-center">
                <p className="text-sm font-black text-lime">正确！</p>
                <p className="mt-1 font-mono text-xs text-paper/55">
                  {record.display}
                </p>
              </div>
            ) : result === "wrong" && !revealed ? (
              <p className="mt-5 text-center text-xs font-bold text-red-300">
                再试一次（{attempts} / 3）
              </p>
            ) : null}

            {revealed && result !== "correct" ? (
              <p className="mt-5 text-center text-sm font-black text-lime">
                正确答案：{record.display} · 按 Enter 进入下一题
              </p>
            ) : null}
          </section>

          <p className="mt-4 text-center text-[11px] font-bold text-paper/30">
            先回忆整句，再把缺失的单词敲出来
          </p>
        </div>
      </main>
    </div>
  );
}

function ReviewEmpty({
  title,
  description,
  onBack,
}: {
  title: string;
  description: string;
  onBack: () => void;
}) {
  return (
    <div className="grid min-h-dvh place-items-center bg-arena p-6 text-paper">
      <div className="w-full max-w-md rounded-card border-2 border-paper/15 bg-paper/5 p-8 text-center">
        <BookOpen className="mx-auto size-9 text-paper/40" />
        <p className="mt-5 text-xl font-black">{title}</p>
        <p className="mt-2 text-sm leading-6 text-paper/50">
          {description}
        </p>
        <Button variant="lime" className="mt-6" onClick={onBack}>
          返回错词本
        </Button>
      </div>
    </div>
  );
}
