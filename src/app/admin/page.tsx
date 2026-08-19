import { db } from "@/lib/db";
import { StatCard } from "@/components/ui";

export default async function AdminDashboard() {
  const [studentCount, subjectCount, contentCount, publishedCount, quizCount, flashcardCount, pendingMaterials] =
    await Promise.all([
      db.user.count({ where: { role: "STUDENT" } }),
      db.subject.count(),
      db.content.count(),
      db.content.count({ where: { status: "PUBLISHED" } }),
      db.quiz.count(),
      db.flashcard.count(),
      db.material.count({ where: { status: { in: ["DRAFT", "REVIEW", "PROCESSING"] } } }),
    ]);

  const attempts = await db.quizAttempt.findMany({ select: { correct: true, totalQuestions: true } });
  const totalQ = attempts.reduce((s, a) => s + a.totalQuestions, 0);
  const totalCorrect = attempts.reduce((s, a) => s + a.correct, 0);
  const avgAccuracy = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0;

  const activeStudents = await db.user.count({
    where: { role: "STUDENT", quizAttempts: { some: {} } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Dashboard</h1>
        <p className="text-sm text-muted mt-1">Visão geral da plataforma.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Alunos cadastrados" value={studentCount} />
        <StatCard label="Disciplinas" value={subjectCount} />
        <StatCard label="Conteúdos publicados" value={`${publishedCount} de ${contentCount}`} />
        <StatCard label="Materiais pendentes de revisão" value={pendingMaterials} />
        <StatCard label="Quizzes" value={quizCount} />
        <StatCard label="Flashcards" value={flashcardCount} />
        <StatCard label="Taxa média de acerto" value={`${avgAccuracy}%`} />
        <StatCard label="Alunos ativos" value={activeStudents} />
      </div>
    </div>
  );
}
