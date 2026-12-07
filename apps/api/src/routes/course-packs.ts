import { Hono } from "hono";
import {
  sentenceGrammarSchema,
  themeSchema,
} from "@typequest/shared";
import { prisma } from "../db";

export const coursePackRoutes = new Hono();

coursePackRoutes.get("/", async (c) => {
  const packs = await prisma.coursePack.findMany({
    orderBy: { sortOrder: "asc" },
    include: {
      levels: {
        select: {
          _count: {
            select: { sentences: true },
          },
        },
      },
    },
  });

  const data = packs.map((pack) => ({
    id: pack.id,
    title: pack.title,
    subtitle: pack.subtitle,
    difficulty: pack.difficulty,
    theme: themeSchema.parse(pack.theme),
    emoji: pack.emoji,
    levelCount: pack.levels.length,
    sentenceCount: pack.levels.reduce(
      (total, level) => total + level._count.sentences,
      0,
    ),
  }));

  return c.json({ data });
});

coursePackRoutes.get("/:packId", async (c) => {
  const packId = c.req.param("packId");

  const pack = await prisma.coursePack.findUnique({
    where: { id: packId },
    include: {
      levels: {
        orderBy: { sortOrder: "asc" },
        include: {
          sentences: {
            orderBy: { sortOrder: "asc" },
          },
        },
      },
    },
  });

  if (!pack) {
    return c.json(
      { error: { code: "NOT_FOUND", message: "课程包不存在" } },
      404,
    );
  }

  const data = {
    id: pack.id,
    title: pack.title,
    subtitle: pack.subtitle,
    description: pack.description,
    difficulty: pack.difficulty,
    theme: themeSchema.parse(pack.theme),
    emoji: pack.emoji,
    levelCount: pack.levels.length,
    sentenceCount: pack.levels.reduce(
      (total, level) => total + level.sentences.length,
      0,
    ),
    levels: pack.levels.map((level) => ({
      id: level.id,
      title: level.title,
      difficulty: level.difficulty,
      sortOrder: level.sortOrder,
      sentences: level.sentences.map((sentence) => ({
        id: sentence.id,
        chinese: sentence.chinese,
        english: sentence.english,
        grammar: sentenceGrammarSchema.nullable().parse(sentence.grammar),
        sortOrder: sentence.sortOrder,
      })),
    })),
  };

  return c.json({ data });
});
