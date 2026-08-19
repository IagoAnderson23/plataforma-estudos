import { db } from "@/lib/db";

/**
 * Todas as funções aqui calculam progresso a partir de StudentProgress
 * cruzado com o conteúdo publicado. Nenhum percentual é lido de um
 * campo gravado manualmente, exatamente como pedido no requisito 9.
 */

export async function getSubjectProgress(studentId: string, subjectId: string) {
  const publishedContents = await db.content.findMany({
    where: { status: "PUBLISHED", module: { subjectId } },
    select: { id: true },
  });
  if (publishedContents.length === 0) return { percentage: 0, completed: 0, total: 0 };

  const completedCount = await db.studentProgress.count({
    where: {
      studentId,
      completed: true,
      contentId: { in: publishedContents.map((c) => c.id) },
    },
  });

  return {
    percentage: Math.round((completedCount / publishedContents.length) * 100),
    completed: completedCount,
    total: publishedContents.length,
  };
}

export async function getModuleProgress(studentId: string, moduleId: string) {
  const publishedContents = await db.content.findMany({
    where: { status: "PUBLISHED", moduleId },
    select: { id: true },
  });
  if (publishedContents.length === 0) return { percentage: 0, completed: 0, total: 0 };

  const completedCount = await db.studentProgress.count({
    where: {
      studentId,
      completed: true,
      contentId: { in: publishedContents.map((c) => c.id) },
    },
  });

  return {
    percentage: Math.round((completedCount / publishedContents.length) * 100),
    completed: completedCount,
    total: publishedContents.length,
  };
}

export async function getOverallProgress(studentId: string) {
  const totalPublished = await db.content.count({ where: { status: "PUBLISHED" } });
  if (totalPublished === 0) return { percentage: 0, completed: 0, total: 0 };

  const completedCount = await db.studentProgress.count({
    where: { studentId, completed: true, content: { status: "PUBLISHED" } },
  });

  return {
    percentage: Math.round((completedCount / totalPublished) * 100),
    completed: completedCount,
    total: totalPublished,
  };
}

export async function getQuizPerformance(studentId: string) {
  const attempts = await db.quizAttempt.findMany({ where: { studentId } });
  const totalQuestions = attempts.reduce((sum, a) => sum + a.totalQuestions, 0);
  const totalCorrect = attempts.reduce((sum, a) => sum + a.correct, 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  return { attempts: attempts.length, totalQuestions, totalCorrect, accuracy };
}

/** Tópicos onde o aluno mais errou, com base nas respostas de quiz já registradas. */
export async function getWeakTopics(studentId: string, limit = 3) {
  const wrongAnswers = await db.quizAnswer.findMany({
    where: { isCorrect: false, attempt: { studentId } },
    include: { question: true },
  });

  const counts = new Map<string, number>();
  for (const wa of wrongAnswers) {
    const topic = wa.question.topic || "Sem tópico definido";
    counts.set(topic, (counts.get(topic) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([topic, errors]) => ({ topic, errors }));
}
