import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getOverallProgress, getQuizPerformance, getSubjectProgress, getWeakTopics } from "@/lib/progress";
import { ProgressBar, StatCard, EmptyState } from "@/components/ui";

export default async function ProgressoPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const overall = await getOverallProgress(user.id);
  const quizPerf = await getQuizPerformance(user.id);
  const weakTopics = await getWeakTopics(user.id);

  const subjects = await db.subject.findMany({ orderBy: { name: "asc" } });
  const subjectsWithProgress = await Promise.all(
    subjects.map(async (s) => ({ subject: s, progress: await getSubjectProgress(user.id, s.id) }))
  );

  const attempts = await db.quizAttempt.findMany({
    where: { studentId: user.id },
    orderBy: { startedAt: "desc" },
    take: 10,
    include: { quiz: { include: { content: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Seu progresso</h1>
        <p className="text-sm text-muted mt-1">Visão geral do seu desempenho na plataforma.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="Progresso geral" value={`${overall.percentage}%`} />
        <StatCard label="Tentativas de quiz" value={quizPerf.attempts} />
        <StatCard label="Taxa de acerto" value={`${quizPerf.accuracy}%`} />
        <StatCard label="Questões respondidas" value={quizPerf.totalQuestions} />
      </div>

      <div>
        <h2 className="text-sm font-semibold text-ink mb-3">Progresso por disciplina</h2>
        <div className="grid gap-3">
          {subjectsWithProgress.map(({ subject, progress }) => (
            <div key={subject.id} className="bg-white border border-gray-200 rounded-xl p-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-ink">{subject.name}</span>
                <span className="text-muted">{progress.completed} de {progress.total} · {progress.percentage}%</span>
              </div>
              <ProgressBar percentage={progress.percentage} />
            </div>
          ))}
        </div>
      </div>

      {weakTopics.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-ink mb-3">Você apresentou maior dificuldade em</h2>
          <div className="flex flex-wrap gap-2">
            {weakTopics.map((t) => (
              <span key={t.topic} className="text-sm bg-brand-50 text-brand-700 border border-brand-200 rounded-full px-3 py-1">
                {t.topic} ({t.errors} {t.errors === 1 ? "erro" : "erros"})
              </span>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="text-sm font-semibold text-ink mb-3">Histórico de quizzes</h2>
        {attempts.length === 0 ? (
          <EmptyState title="Nenhum quiz respondido ainda" description="Seus resultados aparecerão aqui assim que você responder o primeiro quiz." />
        ) : (
          <div className="grid gap-2">
            {attempts.map((a) => (
              <div key={a.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex justify-between items-center">
                <div>
                  <p className="text-sm font-medium text-ink">{a.quiz.title}</p>
                  <p className="text-xs text-muted">{a.quiz.content.title}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-ink">{a.correct}/{a.totalQuestions} · {a.percentage}%</p>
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
