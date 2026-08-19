import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { markContentCompleteAction } from "../actions";

const REFERENCE_LABELS: Record<string, string> = {
  PDF: "PDF", BOOK: "Livro", ARTICLE: "Artigo", SITE: "Site", OTHER: "Outra fonte",
};

export default async function ConteudoPage({ params }: { params: { contentId: string } }) {
  const user = await getCurrentUser();
  if (!user) return null;

  const content = await db.content.findUnique({
    where: { id: params.contentId, status: "PUBLISHED" },
    include: {
      module: { include: { contents: { where: { status: "PUBLISHED" }, orderBy: { order: "asc" } }, subject: true } },
      references: true,
      materials: { where: { publicToStudents: true } },
      quiz: true,
      flashcards: true,
    },
  });
  if (!content) notFound();

  const progress = await db.studentProgress.findUnique({
    where: { studentId_contentId: { studentId: user.id, contentId: content.id } },
  });
  const isCompleted = progress?.completed ?? false;

  const siblings = content.module.contents;
  const currentIndex = siblings.findIndex((c) => c.id === content.id);
  const prev = currentIndex > 0 ? siblings[currentIndex - 1] : null;
  const next = currentIndex < siblings.length - 1 ? siblings[currentIndex + 1] : null;

  const boundMarkComplete = markContentCompleteAction.bind(null, content.id);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <Link href={`/aluno/disciplinas/${content.module.subjectId}`} className="text-sm text-brand-600 hover:underline">
          ← {content.module.subject.name}
        </Link>
        <h1 className="text-2xl font-semibold text-ink mt-2">{content.title}</h1>
        {content.subtitle && <p className="text-muted mt-1">{content.subtitle}</p>}
      </div>

      <article className="bg-white border border-gray-200 rounded-xl p-6 prose prose-sm max-w-none whitespace-pre-line text-ink">
        {content.body}
      </article>

      {content.materials.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm font-medium text-ink mb-2">Material original</p>
          {content.materials.map((m) => (
            <a key={m.id} href={m.filePath} target="_blank" rel="noreferrer" className="text-sm text-brand-600 hover:underline block">
              Ver PDF: {m.title}
            </a>
          ))}
        </div>
      )}

      {content.references.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-4">
          <p className="text-sm font-medium text-ink mb-2">Referências</p>
          <ul className="space-y-1">
            {content.references.map((r) => (
              <li key={r.id} className="text-sm text-muted">
                <span className="text-xs uppercase tracking-wide text-brand-600 mr-2">{REFERENCE_LABELS[r.type]}</span>
                {r.url ? (
                  <a href={r.url} target="_blank" rel="noreferrer" className="hover:underline">{r.citation}</a>
                ) : (
                  r.citation
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {content.quiz && (
          <Link href={`/aluno/quiz/${content.quiz.id}`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:border-brand-300">
            Fazer quiz deste conteúdo
          </Link>
        )}
        {content.flashcards.length > 0 && (
          <Link href={`/aluno/flashcards/${content.id}`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:border-brand-300">
            Revisar flashcards
          </Link>
        )}
        <form action={boundMarkComplete}>
          <button
            type="submit"
            disabled={isCompleted}
            className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isCompleted ? "Conteúdo concluído" : "Marcar como concluído"}
          </button>
        </form>
      </div>

      <div className="flex justify-between pt-4 border-t border-gray-200">
        {prev ? (
          <Link href={`/aluno/conteudo/${prev.id}`} className="text-sm text-brand-600 hover:underline">← Anterior</Link>
        ) : <span />}
        {next ? (
          <Link href={`/aluno/conteudo/${next.id}`} className="text-sm text-brand-600 hover:underline">Próximo →</Link>
        ) : <span />}
      </div>
    </div>
  );
}
