import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getOverallProgress, getQuizPerformance, getSubjectProgress } from "@/lib/progress";
import { ProgressBar, StatCard } from "@/components/ui";

export default async function AlunoDashboard() {
  const user = await getCurrentUser();
  if (!user) return null;

  const overall = await getOverallProgress(user.id);
  const quizPerf = await getQuizPerformance(user.id);

  const subjects = await db.subject.findMany({ orderBy: { name: "asc" } });
  const subjectsWithProgress = await Promise.all(
    subjects.map(async (s) => ({ subject: s, progress: await getSubjectProgress(user.id, s.id) }))
  );
  const inProgress = subjectsWithProgress
    .filter((s) => s.progress.total > 0 && s.progress.percentage < 100)
    .sort((a, b) => b.progress.percentage - a.progress.percentage)
    .slice(0, 3);

  const flashcardsReviewed = await db.flashcardProgress.count({ where: { studentId: user.id } });

  const recentAttempts = await db.quizAttempt.findMany({
    where: { studentId: user.id },
    orderBy: { startedAt: "desc" },
    take: 3,
    include: { quiz: { include: { content: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Olá, {user.name.split(" ")[0]}</h1>
        <p className="text-muted text-sm mt-1">Continue seus estudos de onde parou.</p>
        <div className="mt-4 max-w-md">
          <div className="flex justify-between text-sm mb-1">
            <span className="text-ink font-medium">Progresso geral</span>
            <span className="text-muted">{overall.percentage}%</span>
          </div>
          <ProgressBar percentage={overall.percentage} />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Conteúdos concluídos" value={overall.completed} />
        <StatCard label="Questões respondidas" value={quizPerf.totalQuestions} />
        <StatCard label="Taxa de acerto" value={`${quizPerf.accuracy}%`} />
        <StatCard label="Flashcards revisados" value={flashcardsReviewed} />
      </div>

      {inProgress.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink mb-3">Continue de onde parou</h2>
          <div className="grid gap-3">
            {inProgress.map(({ subject, progress }) => (
              <Link
                key={subject.id}
                href={`/aluno/disciplinas/${subject.id}`}
                className="block bg-white border border-gray-200 rounded-xl p-4 hover:border-brand-300 transition-colors"
              >
                <div className="flex justify-between items-center mb-2">
                  <p className="font-medium text-ink">{subject.name}</p>
                  <span className="text-sm text-muted">{progress.percentage}%</span>
                </div>
                <ProgressBar percentage={progress.percentage} />
              </Link>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-ink mb-3">Atividades recentes</h2>
        {recentAttempts.length === 0 ? (
          <p className="text-sm text-muted">Nenhuma atividade registrada ainda.</p>
        ) : (
          <div className="grid gap-2">
            {recentAttempts.map((a) => (
              <div key={a.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-ink">{a.quiz.title}</p>
                  <p className="text-xs text-muted">{a.quiz.content.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-ink">{a.correct}/{a.totalQuestions}</p>
                  <p className="text-xs text-muted">{new Date(a.startedAt).toLocaleDateString("pt-BR")}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
