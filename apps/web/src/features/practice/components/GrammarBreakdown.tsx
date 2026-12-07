import type {
  GrammarPart,
  GrammarRole,
  SentenceGrammar,
} from "@typequest/shared";
import { cn } from "@/lib/utils";

const ROLE_META: Record<
  GrammarRole,
  { label: string; chip: string; dot: string }
> = {
  subject: {
    label: "主语",
    chip: "border-sky/40 bg-sky/10 text-sky",
    dot: "bg-sky",
  },
  predicate: {
    label: "谓语",
    chip: "border-flame/40 bg-flame/10 text-flame",
    dot: "bg-flame",
  },
  object: {
    label: "宾语",
    chip: "border-lime/40 bg-lime/10 text-lime",
    dot: "bg-lime",
  },
  attributive: {
    label: "定语",
    chip: "border-amber-300/40 bg-amber-300/10 text-amber-200",
    dot: "bg-amber-300",
  },
  adverbial: {
    label: "状语",
    chip: "border-teal-300/40 bg-teal-300/10 text-teal-200",
    dot: "bg-teal-300",
  },
  predicative: {
    label: "表语",
    chip: "border-violet-300/40 bg-violet-300/10 text-violet-200",
    dot: "bg-violet-300",
  },
  complement: {
    label: "补语",
    chip: "border-pink-300/40 bg-pink-300/10 text-pink-200",
    dot: "bg-pink-300",
  },
  auxiliary: {
    label: "助动词",
    chip: "border-paper/25 bg-paper/10 text-paper/75",
    dot: "bg-paper/60",
  },
  connector: {
    label: "连接",
    chip: "border-paper/20 bg-paper/5 text-paper/60",
    dot: "bg-paper/40",
  },
  other: {
    label: "其他",
    chip: "border-paper/15 bg-paper/5 text-paper/50",
    dot: "bg-paper/30",
  },
};

const POS_META: Record<string, { label: string; className: string }> = {
  NOUN: { label: "名词", className: "text-sky-200" },
  PROPN: { label: "专有名词", className: "text-sky-300" },
  VERB: { label: "动词", className: "text-flame" },
  AUX: { label: "助动词", className: "text-orange-200" },
  PRON: { label: "代词", className: "text-lime" },
  DET: { label: "限定词", className: "text-lime/80" },
  ADJ: { label: "形容词", className: "text-amber-200" },
  ADV: { label: "副词", className: "text-teal-200" },
  ADP: { label: "介词", className: "text-violet-200" },
  CCONJ: { label: "并列连词", className: "text-paper/60" },
  SCONJ: { label: "从属连词", className: "text-paper/60" },
  PART: { label: "小品词", className: "text-paper/60" },
  NUM: { label: "数词", className: "text-violet-300" },
  INTJ: { label: "叹词", className: "text-pink-200" },
  PUNCT: { label: "标点", className: "text-paper/30" },
  X: { label: "其他", className: "text-paper/40" },
};

function PartLeaf({ part }: { part: GrammarPart }) {
  const meta = ROLE_META[part.role];

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 py-0.5">
      <span
        className={cn(
          "inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-black",
          meta.chip,
        )}
      >
        <span className={cn("size-1.5 rounded-full", meta.dot)} aria-hidden />
        {meta.label}
      </span>
      <span className="font-mono text-sm font-bold text-paper">
        {part.text}
      </span>
      {part.note ? (
        <span className="text-xs leading-5 text-paper/45">{part.note}</span>
      ) : null}
    </div>
  );
}

function SyntaxTree({ grammar }: { grammar: SentenceGrammar }) {
  const subjects = grammar.parts.filter((part) => part.role === "subject");
  const predicateParts = grammar.parts.filter(
    (part) =>
      part.role !== "subject" &&
      part.role !== "other" &&
      part.role !== "connector",
  );
  const extras = grammar.parts.filter(
    (part) => part.role === "other" || part.role === "connector",
  );

  return (
    <div className="mt-4">
      <p className="text-[10px] font-black tracking-[0.16em] text-paper/35">
        句法树（成分层级）
      </p>
      <ul className="mt-2">
        <li>
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="font-mono text-xs font-black text-paper">句子</span>
            <span className="text-[10px] text-paper/35">
              {grammar.pattern}
            </span>
          </div>

          <ul className="mt-1 ml-3 space-y-2 border-l border-paper/15 pl-3">
            {subjects.length > 0 ? (
              <li>
                <p className="text-[10px] font-black text-sky">主语短语</p>
                <ul className="ml-2 mt-1 border-l border-paper/10 pl-3">
                  {subjects.map((part, index) => (
                    <li key={`subject-${index}`}>
                      <PartLeaf part={part} />
                    </li>
                  ))}
                </ul>
              </li>
            ) : null}

            {predicateParts.length > 0 ? (
              <li>
                <p className="text-[10px] font-black text-flame">谓语短语</p>
                <ul className="ml-2 mt-1 border-l border-paper/10 pl-3">
                  {predicateParts.map((part, index) => (
                    <li key={`predicate-${index}`}>
                      <PartLeaf part={part} />
                    </li>
                  ))}
                </ul>
              </li>
            ) : null}

            {extras.map((part, index) => (
              <li key={`extra-${index}`}>
                <PartLeaf part={part} />
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </div>
  );
}

export function GrammarBreakdown({
  grammar,
  english,
}: {
  grammar: SentenceGrammar;
  english: string;
}) {
  const posTokens =
    grammar.syntax?.tokens.filter((token) => token.pos !== "PUNCT") ?? [];

  return (
    <section className="mt-4 rounded-card border-2 border-paper/15 bg-arena/80 p-4 sm:mt-6 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-black tracking-[0.18em] text-paper/40">
          SENTENCE STRUCTURE · 句子结构
        </p>
        <span className="rounded-full border border-paper/20 px-2.5 py-1 text-[10px] font-black text-paper/75">
          {grammar.pattern}
        </span>
      </div>

      <p className="mt-3 font-mono text-sm font-bold leading-6 text-paper/80">
        {english}
      </p>

      {grammar.syntax ? (
        <div className="mt-4">
          <p className="text-[10px] font-black tracking-[0.16em] text-paper/35">
            逐词词性
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {posTokens.map((token, index) => {
              const meta = POS_META[token.pos] ?? POS_META.X!;
              return (
                <span
                  key={`${token.text}-${index}`}
                  className="inline-flex items-baseline gap-1 rounded-md border border-paper/10 bg-paper/5 px-1.5 py-1"
                >
                  <span className="font-mono text-xs font-bold text-paper">
                    {token.text}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] font-black",
                      meta.className,
                    )}
                  >
                    {meta.label}
                  </span>
                </span>
              );
            })}
          </div>
        </div>
      ) : null}

      <SyntaxTree grammar={grammar} />

      {grammar.tip ? (
        <p className="mt-4 border-t border-paper/10 pt-3 text-xs leading-5 text-paper/55">
          {grammar.tip}
        </p>
      ) : null}
    </section>
  );
}
