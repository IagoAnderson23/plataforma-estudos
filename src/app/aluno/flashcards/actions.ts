"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function rateFlashcardAction(flashcardId: string, difficulty: "EASY" | "MEDIUM" | "HARD") {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Não autorizado.");

  await db.flashcardProgress.upsert({
    where: { studentId_flashcardId: { studentId: user.id, flashcardId } },
    update: { difficulty, reviewedAt: new Date(), timesReviewed: { increment: 1 } },
    create: { studentId: user.id, flashcardId, difficulty },
  });
}
