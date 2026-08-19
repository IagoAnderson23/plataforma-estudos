import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { FlashcardDeck } from "./flashcard-deck";

type FlashcardDifficulty = "EASY" | "MEDIUM" | "HARD" | null;

export default async function FlashcardsPage({
  params,
}: {
  params: { contentId: string };
}) {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  const content = await db.content.findUnique({
    where: { id: params.contentId },
    include: {
      flashcards: true,
    },
  });

  if (!content || content.flashcards.length === 0) {
    notFound();
  }

  const progress = await db.flashcardProgress.findMany({
    where: {
      studentId: user.id,
      flashcardId: {
        in: content.flashcards.map((f) => f.id),
      },
    },
  });

  const difficultyByCard: Record<string, FlashcardDifficulty> =
    Object.fromEntries(
      progress.map((p) => [
        p.flashcardId,
        p.difficulty as FlashcardDifficulty,
      ])
    );

  const cards = content.flashcards.map((f) => ({
    id: f.id,
    front: f.front,
    back: f.back,
    difficulty: difficultyByCard[f.id] ?? null,
  }));

  return (
    <div className="max-w-xl">
      <p className="text-sm text-muted mb-1">{content.title}</p>

      <h1 className="text-2xl font-semibold text-ink mb-6">
        Flashcards
      </h1>

      <FlashcardDeck
        contentId={content.id}
        cards={cards}
      />
    </div>
  );
}