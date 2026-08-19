"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function markContentCompleteAction(contentId: string) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Não autorizado.");

  await db.studentProgress.upsert({
    where: { studentId_contentId: { studentId: user.id, contentId } },
    update: { completed: true, completedAt: new Date() },
    create: { studentId: user.id, contentId, completed: true, completedAt: new Date() },
  });

  revalidatePath("/aluno");
  revalidatePath(`/aluno/conteudo/${contentId}`);
}
