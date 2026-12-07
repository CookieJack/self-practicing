import { APP_NAME, APP_SUBTITLE } from "@/config";

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <span className="grid size-10 rotate-[-3deg] place-items-center rounded-xl border-2 border-ink bg-lime text-sm font-black shadow-hard-sm">
        TQ
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-black tracking-[-0.04em]">
          {APP_NAME}
        </span>
        <span className="mt-0.5 text-[10px] font-bold tracking-[0.22em] text-muted">
          {APP_SUBTITLE}
        </span>
      </span>
    </span>
  );
}
