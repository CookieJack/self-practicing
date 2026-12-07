import "dotenv/config";
import { prisma } from "../src/db";
import { coursePacks } from "../src/data/course-packs";
import { advancedGrammarBySentenceId } from "../src/data/advanced-grammar";
import { grammarBySentenceId } from "../src/data/grammar";
import { syntaxBySentenceId } from "../src/data/syntax";

const grammarById = {
  ...grammarBySentenceId,
  ...advancedGrammarBySentenceId,
};

async function main() {
  const missingGrammar = coursePacks
    .flatMap((pack) => pack.levels)
    .flatMap((level) => level.sentences)
    .filter((sentence) => !grammarById[sentence.id])
    .map((sentence) => sentence.id);

  if (missingGrammar.length > 0) {
    throw new Error(
      `Missing grammar annotations: ${missingGrammar.join(", ")}`,
    );
  }

  const missingSyntax = coursePacks
    .flatMap((pack) => pack.levels)
    .flatMap((level) => level.sentences)
    .filter((sentence) => !syntaxBySentenceId[sentence.id])
    .map((sentence) => sentence.id);

  if (missingSyntax.length > 0) {
    throw new Error(
      `Missing syntax annotations: ${missingSyntax.join(", ")}`,
    );
  }

  await prisma.$transaction(async (tx) => {
    await tx.sentence.deleteMany();
    await tx.level.deleteMany();
    await tx.coursePack.deleteMany();

    for (const [packIndex, pack] of coursePacks.entries()) {
      await tx.coursePack.create({
        data: {
          id: pack.id,
          title: pack.title,
          subtitle: pack.subtitle,
          description: pack.description,
          difficulty: pack.difficulty,
          theme: pack.theme,
          emoji: pack.emoji,
          sortOrder: packIndex,
          levels: {
            create: pack.levels.map((level, levelIndex) => ({
              id: level.id,
              title: level.title,
              difficulty: level.difficulty,
              sortOrder: levelIndex,
              sentences: {
                create: level.sentences.map((sentence, sentenceIndex) => ({
                  id: sentence.id,
                  chinese: sentence.chinese,
                  english: sentence.english,
                  grammar: {
                    ...grammarById[sentence.id]!,
                    syntax: syntaxBySentenceId[sentence.id] ?? null,
                  },
                  sortOrder: sentenceIndex,
                })),
              },
            })),
          },
        },
      });
    }
  });

  const [packs, levels, sentences] = await Promise.all([
    prisma.coursePack.count(),
    prisma.level.count(),
    prisma.sentence.count(),
  ]);

  console.log(
    `Seeded ${packs} course packs, ${levels} levels, ${sentences} sentences.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
