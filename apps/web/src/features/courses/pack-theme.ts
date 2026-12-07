import type { Theme } from "@typequest/shared";

export interface PackTheme {
  cover: string;
  coverText: string;
  accent: string;
  segment: string;
}

export const packThemes: Record<Theme, PackTheme> = {
  orange: {
    cover: "bg-[#ffe0cf]",
    coverText: "text-[#7a2e0c]",
    accent: "bg-flame",
    segment: "bg-flame",
  },
  teal: {
    cover: "bg-[#d8f1e8]",
    coverText: "text-[#0b5c4c]",
    accent: "bg-[#0e8c74]",
    segment: "bg-[#0e8c74]",
  },
  violet: {
    cover: "bg-[#e7dfff]",
    coverText: "text-[#3b2a85]",
    accent: "bg-[#6d4aff]",
    segment: "bg-[#6d4aff]",
  },
};

export function getPackCtaLabel(completed: number, total: number): string {
  if (completed === 0) {
    return "开始练习";
  }
  if (completed >= total) {
    return "再刷一遍";
  }
  return "继续练习";
}
