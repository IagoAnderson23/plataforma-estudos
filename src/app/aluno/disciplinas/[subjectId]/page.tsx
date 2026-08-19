import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getModuleProgress } from "@/lib/progress";
import { ProgressBar } from "@/components/ui";

export default async function DisciplinaPage({ params }: { params: { subjectId: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const subject = await db.subject.findUnique({
    where: { id: params.subjectId },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: { contents: { where: { status: "PUBLISHED" }, orderBy: { order: "asc" } } },
      },
    },
  });
  if (!subject) notFound();

  const completedContentIds = new Set(
    (
      await db.studentProgress.findMany({
        where: { studentId: user.id, completed: true },
        select: { contentId: true },
      })
    ).map((p) => p.contentId)
  );

  const modulesWithProgress = await Promise.all(
    subject.modules.map(async (module) => ({
      module,
      progress: await getModuleProgress(user.id, module.id),
    }))
  );

  return (
    <div className="space-y-8">
      <div>
        <Link href="/aluno/disciplinas" className="text-sm text-brand-600 hover:underline">← Disciplinas</Link>
        <h1 className="text-2xl font-semibold text-ink mt-2">{subject.name}</h1>
        {subject.description && <p className="text-sm text-muted mt-1">{subject.description}</p>}
      </div>

      {modulesWithProgress.map(({ module, progress }) => {
        return (
          <div key={module.id}>
            <div className="flex justify-between items-center mb-2">
              <h2 className="font-semibold text-ink">{module.name}</h2>
              <span className="text-xs text-muted">{progress.percentage}%</span>
            </div>
            <ProgressBar percentage={progress.percentage} colorClass="bg-brand-500" />

            {module.contents.length === 0 ? (
              <p className="text-sm text-muted mt-3">Nenhum conteúdo publicado neste módulo ainda.</p>
            ) : (
              <div className="mt-3 grid gap-2">
                {module.contents.map((content) => (
                  <Link
                    key={content.id}
                    href={`/aluno/conteudo/${content.id}`}
                    className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-brand-300 transition-colors"
                  >
                    <div>
                      <p className="text-sm font-medium text-ink">{content.title}</p>
                      {content.subtitle && <p className="text-xs text-muted">{content.subtitle}</p>}
                    </div>
                    {completedContentIds.has(content.id) ? (
                      <span className="text-xs font-medium text-green-700 bg-green-100 rounded-full px-2.5 py-0.5">Concluído</span>
                    ) : (
                      <span className="text-xs text-muted">Continuar →</span>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
