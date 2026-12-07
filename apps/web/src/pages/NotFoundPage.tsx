import { Link } from "react-router";
import { AppShell } from "@/components/AppShell";

export function NotFoundPage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-3xl px-5 py-24 text-center">
        <p className="text-7xl font-black tracking-[-0.06em] text-flame">404</p>
        <h1 className="mt-4 text-3xl font-black">这一关不存在</h1>
        <p className="mt-2 text-sm text-muted">
          可能是链接敲错了，回首页重新开始吧。
        </p>
        <Link
          to="/"
          className="mt-7 inline-flex rounded-xl border-2 border-ink bg-lime px-5 py-2.5 text-sm font-black shadow-hard-sm"
        >
          返回首页
        </Link>
      </div>
    </AppShell>
  );
}
