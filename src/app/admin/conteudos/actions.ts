"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

async function requireAdmin() {
  const user = await getCurrentUser();

  if (!user || user.role !== "ADMIN") {
    throw new Error("Não autorizado.");
  }

  return user;
}

/* ---------- Conteúdo ---------- */

export async function createContentAction(formData: FormData) {
  await requireAdmin();

  const moduleId = String(formData.get("moduleId") || "");
  const title = String(formData.get("title") || "").trim();
  const subtitle = String(formData.get("subtitle") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const summary = String(formData.get("summary") || "").trim();

  if (!moduleId || !title || !body) {
    return;
  }

  const module = await db.module.findUnique({
    where: { id: moduleId },
  });

  if (!module) {
    return;
  }

  const count = await db.content.count({
    where: { moduleId },
  });

  const content = await db.content.create({
    data: {
      moduleId,
      title,
      subtitle: subtitle || null,
      body,
      summary: summary || null,
      order: count + 1,
      status: "DRAFT",
    },
  });

  revalidatePath(`/admin/disciplinas/${module.subjectId}`);

  redirect(`/admin/conteudos/${content.id}`);
}

export async function updateContentAction(
  contentId: string,
  formData: FormData
) {
  await requireAdmin();

  const title = String(formData.get("title") || "").trim();
  const subtitle = String(formData.get("subtitle") || "").trim();
  const body = String(formData.get("body") || "").trim();
  const summary = String(formData.get("summary") || "").trim();

  if (!title || !body) {
    return;
  }

  await db.content.update({
    where: { id: contentId },
    data: {
      title,
      subtitle: subtitle || null,
      body,
      summary: summary || null,
    },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}

export async function setContentStatusAction(
  contentId: string,
  status: "DRAFT" | "REVIEW" | "PUBLISHED" | "ARCHIVED"
) {
  await requireAdmin();

  await db.content.update({
    where: { id: contentId },
    data: {
      status,
      publishedAt:
        status === "PUBLISHED"
          ? new Date()
          : undefined,
    },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
  revalidatePath("/admin/conteudos");
}

export async function deleteContentAction(
  contentId: string,
  subjectId: string
) {
  await requireAdmin();

  await db.content.delete({
    where: { id: contentId },
  });

  revalidatePath(`/admin/disciplinas/${subjectId}`);

  redirect(`/admin/disciplinas/${subjectId}`);
}

/* ---------- Quiz ---------- */

export async function ensureQuizAction(contentId: string) {
  await requireAdmin();
  const existing = await db.quiz.findUnique({
    where: { contentId },
  });

  if (existing) {
    return;
}

  const content = await db.content.findUnique({
    where: { id: contentId },
  });

  if (!content) {
    throw new Error("Conteúdo não encontrado.");
  }

  const quiz = await db.quiz.create({
    data: {
      contentId,
      title: `Quiz de ${content.title}`,
    },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);

  return;
}

/* ---------- Questões ---------- */

export async function addQuestionAction(
  contentId: string,
  quizId: string,
  formData: FormData
) {
  await requireAdmin();

  const statement = String(
    formData.get("statement") || ""
  ).trim();

  const explanation = String(
    formData.get("explanation") || ""
  ).trim();

  const topic = String(
    formData.get("topic") || ""
  ).trim();

  const difficulty = String(
    formData.get("difficulty") || "medio"
  );

  const correctIndex = Number(
    formData.get("correctIndex") || 0
  );

  const options = [0, 1, 2, 3]
    .map((i) =>
      String(formData.get(`option${i}`) || "").trim()
    )
    .filter((option) => option.length > 0);

  if (!statement || options.length < 2) {
    return;
  }

  if (
    !Number.isInteger(correctIndex) ||
    correctIndex < 0 ||
    correctIndex >= options.length
  ) {
    return;
  }

  const quiz = await db.quiz.findUnique({
    where: { id: quizId },
  });

  if (!quiz || quiz.contentId !== contentId) {
    throw new Error("Quiz inválido.");
  }

  const count = await db.question.count({
    where: { quizId },
  });

  await db.question.create({
    data: {
      quizId,
      statement,
      explanation: explanation || null,
      topic: topic || null,
      difficulty,
      order: count + 1,
      answers: {
        create: options.map((text, index) => ({
          text,
          isCorrect: index === correctIndex,
          order: index + 1,
        })),
      },
    },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}

export async function deleteQuestionAction(
  contentId: string,
  questionId: string
) {
  await requireAdmin();

  const question = await db.question.findUnique({
    where: { id: questionId },
    include: {
      quiz: true,
    },
  });

  if (!question || question.quiz.contentId !== contentId) {
    throw new Error("Questão inválida.");
  }

  await db.question.delete({
    where: { id: questionId },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}

/* ---------- Flashcards ---------- */

export async function addFlashcardAction(
  contentId: string,
  formData: FormData
) {
  await requireAdmin();

  const front = String(
    formData.get("front") || ""
  ).trim();

  const back = String(
    formData.get("back") || ""
  ).trim();

  if (!front || !back) {
    return;
  }

  await db.flashcard.create({
    data: {
      contentId,
      front,
      back,
    },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}

export async function deleteFlashcardAction(
  contentId: string,
  flashcardId: string
) {
  await requireAdmin();

  const flashcard = await db.flashcard.findUnique({
    where: { id: flashcardId },
  });

  if (!flashcard || flashcard.contentId !== contentId) {
    throw new Error("Flashcard inválido.");
  }

  await db.flashcard.delete({
    where: { id: flashcardId },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}

/* ---------- Referências ---------- */

export async function addReferenceAction(
  contentId: string,
  formData: FormData
) {
  await requireAdmin();

  const type = String(
    formData.get("type") || "OTHER"
  ) as "PDF" | "BOOK" | "ARTICLE" | "SITE" | "OTHER";

  const citation = String(
    formData.get("citation") || ""
  ).trim();

  const url = String(
    formData.get("url") || ""
  ).trim();

  if (!citation) {
    return;
  }

  const validTypes = [
    "PDF",
    "BOOK",
    "ARTICLE",
    "SITE",
    "OTHER",
  ];

  if (!validTypes.includes(type)) {
    throw new Error("Tipo de referência inválido.");
  }

  await db.reference.create({
    data: {
      contentId,
      type,
      citation,
      url: url || null,
    },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}

export async function deleteReferenceAction(
  contentId: string,
  referenceId: string
) {
  await requireAdmin();

  const reference = await db.reference.findUnique({
    where: { id: referenceId },
  });

  if (!reference || reference.contentId !== contentId) {
    throw new Error("Referência inválida.");
  }

  await db.reference.delete({
    where: { id: referenceId },
  });

  revalidatePath(`/admin/conteudos/${contentId}`);
}