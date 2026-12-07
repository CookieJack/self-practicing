import { z } from "zod";

export const rankSchema = z.enum(["C", "B", "A", "S", "SS", "SSS"]);
export type Rank = z.infer<typeof rankSchema>;

export const RANK_ORDER: Record<Rank, number> = {
  C: 0,
  B: 1,
  A: 2,
  S: 3,
  SS: 4,
  SSS: 5,
};

export const themeSchema = z.enum(["orange", "teal", "violet"]);
export type Theme = z.infer<typeof themeSchema>;

export const grammarRoleSchema = z.enum([
  "subject",
  "predicate",
  "object",
  "attributive",
  "adverbial",
  "predicative",
  "complement",
  "auxiliary",
  "connector",
  "other",
]);
export type GrammarRole = z.infer<typeof grammarRoleSchema>;

export const grammarPartSchema = z.object({
  role: grammarRoleSchema,
  text: z.string(),
  note: z.string().optional(),
});
export type GrammarPart = z.infer<typeof grammarPartSchema>;

export const syntaxTokenSchema = z.object({
  text: z.string(),
  pos: z.string(),
  dep: z.string(),
  head: z.number().int(),
});
export type SyntaxToken = z.infer<typeof syntaxTokenSchema>;

export const sentenceSyntaxSchema = z.object({
  root: z.number().int(),
  tokens: z.array(syntaxTokenSchema).min(1),
});
export type SentenceSyntax = z.infer<typeof sentenceSyntaxSchema>;

export const sentenceGrammarSchema = z.object({
  pattern: z.string(),
  parts: z.array(grammarPartSchema).min(1),
  tip: z.string().optional(),
  syntax: sentenceSyntaxSchema.nullable().optional(),
});
export type SentenceGrammar = z.infer<typeof sentenceGrammarSchema>;

export const sentenceSchema = z.object({
  id: z.string(),
  chinese: z.string(),
  english: z.string(),
  sortOrder: z.number().int(),
  grammar: sentenceGrammarSchema.nullable(),
});
export type Sentence = z.infer<typeof sentenceSchema>;

export const levelSchema = z.object({
  id: z.string(),
  title: z.string(),
  difficulty: z.string(),
  sortOrder: z.number().int(),
  sentences: z.array(sentenceSchema),
});
export type Level = z.infer<typeof levelSchema>;

export const coursePackSummarySchema = z.object({
  id: z.string(),
  title: z.string(),
  subtitle: z.string(),
  difficulty: z.string(),
  theme: themeSchema,
  emoji: z.string(),
  levelCount: z.number().int(),
  sentenceCount: z.number().int(),
});
export type CoursePackSummary = z.infer<typeof coursePackSummarySchema>;

export const coursePackDetailSchema = coursePackSummarySchema.extend({
  description: z.string(),
  levels: z.array(levelSchema),
});
export type CoursePackDetail = z.infer<typeof coursePackDetailSchema>;

export interface ApiError {
  error: {
    code: "NOT_FOUND" | "INTERNAL";
    message: string;
  };
}
