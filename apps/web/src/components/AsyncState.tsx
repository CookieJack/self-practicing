import { Button } from "./ui/button";

export function ErrorPanel({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-card border-2 border-ink bg-white p-8 text-center shadow-hard">
      <p className="text-lg font-black">课程加载失败</p>
      <p className="mt-2 text-sm font-medium text-muted">{message}</p>
      <Button className="mt-5" onClick={onRetry}>
        重试
      </Button>
    </div>
  );
}

export function CardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="h-80 animate-pulse rounded-card border-2 border-ink/20 bg-white/60"
        />
      ))}
    </div>
  );
}
