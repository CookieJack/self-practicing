import type { ReactNode } from "react";
import { Link } from "react-router";
import { APP_TAGLINE } from "@/config";
import { getMistakeCount } from "@/features/review/mistakes";
import { Logo } from "./Logo";

export function AppShell({ children }: { children: ReactNode }) {
  const mistakeCount = getMistakeCount();

  return (
    <div className="min-h-dvh bg-paper paper-texture">
      <header className="sticky top-0 z-40 border-b-2 border-ink bg-paper/90 backdrop-blur">
        <div className="h-1 bg-flame" />
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-5">
          <Link
            to="/"
            className="rounded-xl focus:outline-none"
            aria-label="返回 TypeQuest 首页"
          >
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-black sm:inline-flex">
              {APP_TAGLINE}
            </span>
            <a
              href="/#packs"
              className="rounded-full border-2 border-ink bg-lime px-3 py-1 text-xs font-black transition hover:-translate-y-0.5"
            >
              课程
            </a>
            <Link
              to="/review"
              className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-white px-3 py-1 text-xs font-black transition hover:-translate-y-0.5"
            >
              错词本
              {mistakeCount > 0 ? (
                <span className="inline-flex min-w-4 items-center justify-center rounded-full bg-flame px-1 text-[9px] leading-4 text-white">
                  {mistakeCount}
                </span>
              ) : null}
            </Link>
          </div>
        </div>
      </header>

      <main>{children}</main>

      <footer className="border-t-2 border-ink bg-paper">
        <div className="mx-auto max-w-6xl px-5 py-10">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-black tracking-[0.2em] text-muted">
                TYPEQUEST / 2026
              </p>
              <p className="mt-2 max-w-md text-2xl font-black leading-tight">
                句子练熟了，表达自然就顺了。
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-[11px] font-black text-muted">
              <span className="rounded-full border border-ink/15 px-3 py-1.5">
                本地进度
              </span>
              <span className="rounded-full border border-ink/15 px-3 py-1.5">
                无需登录
              </span>
              <span className="rounded-full border border-ink/15 px-3 py-1.5">
                内置课程包
              </span>
            </div>
          </div>
          <div className="mt-8 flex flex-col gap-2 border-t border-ink/10 pt-4 text-[10px] font-bold text-muted sm:flex-row sm:items-center sm:justify-between">
            <span>TypeQuest · 用打字练句子</span>
            <span>进度保存在本机浏览器</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
