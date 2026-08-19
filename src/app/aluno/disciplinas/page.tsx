import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSubjectProgress } from "@/lib/progress";
import { ProgressBar, EmptyState } from "@/components/ui";

export default async function DisciplinasPage() {
  const user = await getCurrentUser();
  if (!user) return null;

  const subjects = await db.subject.findMany({ orderBy: { name: "asc" } });
  const withProgress = await Promise.all(
    subjects.map(async (s) => ({ subject: s, progress: await getSubjectProgress(user.id, s.id) }))
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Disciplinas</h1>
        <p className="text-sm text-muted mt-1">Todo o conteúdo disponível para você.</p>
      </div>

      {withProgress.length === 0 ? (
        <EmptyState title="Nenhuma disciplina disponível" description="Assim que o administrador publicar conteúdos, eles aparecerão aqui." />
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {withProgress.map(({ subject, progress }) => (
            <Link
              key={subject.id}
              href={`/aluno/disciplinas/${subject.id}`}
              className="bg-white border border-gray-200 rounded-xl p-5 hover:border-brand-300 transition-colors"
            >
              <p className="font-semibold text-ink">{subject.name}</p>
              {subject.description && <p className="text-sm text-muted mt-1 line-clamp-2">{subject.description}</p>}
              <div className="mt-4">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-muted">{progress.completed} de {progress.total} conteúdos</span>
                  <span className="text-muted">{progress.percentage}%</span>
                </div>
                <ProgressBar percentage={progress.percentage} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
