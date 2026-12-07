import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Filter,
  Trash2,
  Volume2,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSpeech } from "@/features/practice/hooks/useSpeech";
import { useSettings } from "@/features/settings/settings";
import type { MistakeWordRecord } from "@/features/review/mistakes";
import {
  clearMistakes,
  getMistakes,
  removeMistake,
  splitAroundWord,
} from "@/features/review/mistakes";

const PACK_LABELS: Record<string, string> = {
  "daily-basics": "日常开口说",
  "campus-exam": "校园与考试",
  "travel-talk": "旅行英语",
  "toefl-advanced": "托福学术进阶",
  "ielts-advanced": "雅思学术进阶",
  "new-concept": "新概念英语",
};

function getLevelLabel(record: MistakeWordRecord): string {
  const packName =
    record.packTitle ?? PACK_LABELS[record.packId] ?? record.packId;
  const match = record.levelId.match(/-l(\d+)$/);
  const levelNumber =
    record.levelNumber ?? (match ? Number(match[1]) : Number.NaN);
  const pieces = [packName];

  if (Number.isFinite(levelNumber)) {
    pieces.push(`Lv.${levelNumber}`);
  }
  if (record.levelTitle) {
    pieces.push(record.levelTitle);
  }
  if (record.difficulty) {
    pieces.push(record.difficulty);
  }

  return pieces.join(" · ");
}

export function ReviewPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { settings } = useSettings();
  const speech = useSpeech(settings.voiceURI);
  const [records, setRecords] = useState(() => getMistakes());
  const [confirmClear, setConfirmClear] = useState(false);
  const [filterLevelId, setFilterLevelId] = useState(
    () => searchParams.get("level") ?? "all",
  );

  const totalWrong = records.reduce(
    (total, record) => total + record.wrongCount,
    0,
  );

  const levelOptions = useMemo(() => {
    const map = new Map<
      string,
      { levelId: string; label: string; count: number }
    >();

    records.forEach((record) => {
      const existing = map.get(record.levelId);
      if (existing) {
        existing.count += 1;
        return;
      }
      map.set(record.levelId, {
        levelId: record.levelId,
        label: getLevelLabel(record),
        count: 1,
      });
    });

    return [...map.values()].sort((a, b) =>
      a.label.localeCompare(b.label, "zh-CN"),
    );
  }, [records]);

  const activeFilter = levelOptions.some(
    (option) => option.levelId === filterLevelId,
  )
    ? filterLevelId
    : "all";

  const filteredRecords =
    activeFilter === "all"
      ? records
      : records.filter((record) => record.levelId === activeFilter);

  const handleFilterChange = (value: string) => {
    setFilterLevelId(value);
    if (value === "all") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ level: value }, { replace: true });
    }
  };

  const handleRemove = (word: string) => {
    removeMistake(word);
    setConfirmClear(false);

    const next = getMistakes();
    setRecords(next);

    if (
      filterLevelId !== "all" &&
      !next.some((record) => record.levelId === filterLevelId)
    ) {
      setFilterLevelId("all");
      setSearchParams({}, { replace: true });
    }
  };

  const handleClear = () => {
    if (!confirmClear) {
      setConfirmClear(true);
      return;
    }
    clearMistakes();
    setRecords([]);
    setFilterLevelId("all");
    setSearchParams({}, { replace: true });
    setConfirmClear(false);
  };

  const practiceWord = (record: MistakeWordRecord) => {
    const params = new URLSearchParams({ word: record.word });
    if (activeFilter !== "all") {
      params.set("level", activeFilter);
    }
    navigate(`/review/play?${params.toString()}`);
  };

  return (
    <AppShell>
      <div className="mx-auto max-w-5xl px-5 py-10">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg text-sm font-black text-muted transition hover:text-ink"
        >
          <ArrowLeft className="size-4" />
          返回首页
        </Link>

        <header className="mt-5 flex flex-col gap-5 rounded-card border-2 border-ink bg-white p-6 shadow-hard sm:flex-row sm:items-end sm:justify-between sm:p-8">
          <div>
            <p className="font-mono text-[10px] font-black tracking-[0.2em] text-flame">
              MISTAKE BOOK
            </p>
            <h1 className="mt-1 text-3xl font-black tracking-tight">
              错词本
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              练习中打错的单词会自动收集。连续复习出错的词会标记为重点，并在本轮结束后自动进入强化练习。
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="lime">{records.length} 个易错词</Badge>
              <Badge tone="flame">累计 {totalWrong} 次错误</Badge>
            </div>
          </div>
          <Button
            size="lg"
            disabled={filteredRecords.length === 0}
            onClick={() =>
              navigate(
                activeFilter === "all"
                  ? "/review/play"
                  : `/review/play?level=${encodeURIComponent(activeFilter)}`,
              )
            }
          >
            开始拼写复习
            <ArrowRight className="size-4" />
          </Button>
        </header>

        {records.length > 0 ? (
          <div className="mt-6 flex flex-col gap-3 rounded-card border-2 border-ink bg-white p-3 shadow-hard-sm sm:flex-row sm:items-center sm:justify-between">
            <label className="flex w-full items-center gap-2 text-xs font-black text-muted sm:w-auto">
              <Filter className="size-3.5 shrink-0" />
              按等级筛选
              <select
                aria-label="按等级筛选错词"
                value={activeFilter}
                onChange={(event) =>
                  handleFilterChange(event.target.value)
                }
                className="min-w-0 flex-1 cursor-pointer rounded-full border-2 border-ink bg-white px-3 py-1.5 text-xs font-black text-ink outline-none sm:flex-none"
              >
                <option value="all">全部等级（{records.length}）</option>
                {levelOptions.map((option) => (
                  <option key={option.levelId} value={option.levelId}>
                    {option.label}（{option.count}）
                  </option>
                ))}
              </select>
            </label>
            <p className="text-xs font-bold text-muted">
              显示 {filteredRecords.length} / {records.length} 个词
            </p>
          </div>
        ) : null}

        {records.length === 0 ? (
          <div className="mt-8 rounded-card border-2 border-ink bg-white p-10 text-center shadow-hard">
            <BookOpen className="mx-auto size-8 text-muted" />
            <h2 className="mt-3 text-xl font-black">错词本还是空的</h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              在练习中打错单词后，它们会自动出现在这里。先完成一关试试。
            </p>
            <Button className="mt-5" onClick={() => navigate("/")}>
              去练习
            </Button>
          </div>
        ) : (
          <div className="mt-8 grid gap-3">
            {filteredRecords.map((record) => {
              const [before, match, after] = splitAroundWord(
                record.english,
                record.display,
              );

              return (
                <article
                  key={record.word}
                  role="button"
                  tabIndex={0}
                  title={`练习 ${record.display}`}
                  aria-label={`练习 ${record.display}`}
                  onClick={() => practiceWord(record)}
                  onKeyDown={(event) => {
                    if (event.target !== event.currentTarget) {
                      return;
                    }
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      practiceWord(record);
                    }
                  }}
                  className="cursor-pointer rounded-card border-2 border-ink bg-white p-4 shadow-hard-sm transition hover:-translate-y-0.5 hover:shadow-hard sm:p-5"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-mono text-2xl font-black tracking-tight">
                      {record.display}
                    </h2>
                    <Badge tone="flame">错误 ×{record.wrongCount}</Badge>
                    {record.reviewStreak && record.reviewStreak >= 2 ? (
                      <Badge tone="ink">
                        重点 · 连错 {record.reviewStreak} 次
                      </Badge>
                    ) : record.reviewStreak === 1 ? (
                      <Badge tone="neutral">待巩固</Badge>
                    ) : null}
                    <span className="ml-auto flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        disabled={!speech.supported}
                        onClick={(event) => {
                          event.stopPropagation();
                          speech.speak(record.display);
                        }}
                        aria-label={`播放 ${record.display}`}
                      >
                        <Volume2 className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleRemove(record.word);
                        }}
                        aria-label={`移除 ${record.display}`}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </span>
                  </div>

                  <p className="mt-2 font-mono text-sm leading-6 text-ink/80">
                    {before}
                    {match ? (
                      <mark className="rounded bg-lime px-1 font-black text-ink">
                        {match}
                      </mark>
                    ) : null}
                    {after}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {record.chinese}
                  </p>
                  <p className="mt-3 flex items-center justify-end gap-1 text-[10px] font-black text-flame">
                    点击练习这个单词
                    <ArrowRight className="size-3" />
                  </p>
                </article>
              );
            })}
          </div>
        )}

        {records.length > 0 ? (
          <div className="mt-8 flex justify-end">
            <Button variant="outline" onClick={handleClear}>
              {confirmClear ? "确认清空？" : "清空错词本"}
            </Button>
          </div>
        ) : null}
      </div>
    </AppShell>
  );
}
