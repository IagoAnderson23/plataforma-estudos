"use server";

import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export type QuizSubmission = { questionId: string; answerId: string }[];

/**
 * Verifica uma única resposta assim que o aluno confirma a escolha,
 * sem expor de antemão qual alternativa é a correta no HTML da página.
 */
export async function checkAnswerAction(questionId: string, answerId: string) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Não autorizado.");

  const question = await db.question.findUnique({
    where: { id: questionId },
    include: { answers: true },
  });
  if (!question) throw new Error("Questão não encontrada.");

  const correctAnswer = question.answers.find((a) => a.isCorrect);
  const isCorrect = correctAnswer?.id === answerId;

  return {
    isCorrect,
    correctAnswerId: correctAnswer?.id ?? null,
    explanation: question.explanation,
  };
}

export async function submitQuizAction(quizId: string, submission: QuizSubmission) {
  const user = await getCurrentUser();
  if (!user || user.role !== "STUDENT") throw new Error("Não autorizado.");

  const questions = await db.question.findMany({
    where: { quizId },
    include: { answers: true },
  });

  let correct = 0;
  const answerRecords = questions.map((q) => {
    const given = submission.find((s) => s.questionId === q.id);
    const chosenAnswer = q.answers.find((a) => a.id === given?.answerId);
    const isCorrect = chosenAnswer?.isCorrect ?? false;
    if (isCorrect) correct++;
    return {
      questionId: q.id,
      answerId: chosenAnswer?.id ?? null,
      isCorrect,
    };
  });

  const percentage = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;

  const attempt = await db.quizAttempt.create({
    data: {
      studentId: user.id,
      quizId,
      totalQuestions: questions.length,
      correct,
      percentage,
      finishedAt: new Date(),
      answers: { create: answerRecords },
    },
  });

  const review = questions.map((q) => ({
    questionId: q.id,
    correctAnswerId: q.answers.find((a) => a.isCorrect)?.id ?? null,
    explanation: q.explanation,
  }));

  return { attemptId: attempt.id, correct, total: questions.length, percentage, review };
}
