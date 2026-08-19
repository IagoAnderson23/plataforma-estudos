import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { QuizRunner } from "./quiz-runner";

export default async function QuizPage({ params }: { params: { quizId: string } }) {
  const quiz = await db.quiz.findUnique({
    where: { id: params.quizId },
    include: {
      content: true,
      questions: {
        orderBy: { order: "asc" },
        include: { answers: { orderBy: { order: "asc" } } },
      },
    },
  });
  if (!quiz) notFound();

  const questionsForClient = quiz.questions.map((q) => ({
    id: q.id,
    statement: q.statement,
    explanation: q.explanation,
    topic: q.topic,
    answers: q.answers.map((a) => ({ id: a.id, text: a.text })),
  }));

  return (
    <div className="max-w-2xl">
      <p className="text-sm text-muted mb-1">{quiz.content.title}</p>
      <h1 className="text-2xl font-semibold text-ink mb-6">{quiz.title}</h1>
      <QuizRunner quizId={quiz.id} contentId={quiz.contentId} questions={questionsForClient} />
    </div>
  );
}
