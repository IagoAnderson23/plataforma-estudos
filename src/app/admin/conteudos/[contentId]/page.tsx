import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { StatusPill } from "@/components/ui";
import {
  updateContentAction, setContentStatusAction, deleteContentAction,
  ensureQuizAction, addQuestionAction, deleteQuestionAction,
  addFlashcardAction, deleteFlashcardAction,
  addReferenceAction, deleteReferenceAction,
} from "../actions";

const REFERENCE_TYPES = [
  { value: "PDF", label: "PDF" },
  { value: "BOOK", label: "Livro" },
  { value: "ARTICLE", label: "Artigo" },
  { value: "SITE", label: "Site" },
  { value: "OTHER", label: "Outra" },
];

export default async function AdminConteudoPage({ params }: { params: { contentId: string } }) {
  const content = await db.content.findUnique({
    where: { id: params.contentId },
    include: {
      module: { include: { subject: true } },
      quiz: { include: { questions: { orderBy: { order: "asc" }, include: { answers: { orderBy: { order: "asc" } } } } } },
      flashcards: true,
      references: true,
      materials: true,
    },
  });
  if (!content) notFound();

  const boundUpdate = updateContentAction.bind(null, content.id);
  const boundDelete = deleteContentAction.bind(null, content.id, content.module.subjectId);

  return (
    <div className="space-y-8 max-w-3xl">
      <div className="flex items-start justify-between">
        <div>
          <Link href={`/admin/disciplinas/${content.module.subjectId}`} className="text-sm text-brand-600 hover:underline">
            ← {content.module.subject.name} → {content.module.name}
          </Link>
          <h1 className="text-2xl font-semibold text-ink mt-2">{content.title}</h1>
        </div>
        <StatusPill status={content.status} />
      </div>

      {/* Fluxo de publicação */}
      <div className="bg-white border border-gray-200 rounded-xl p-4 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted mr-2">Status:</span>
        {(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"] as const).map((s) => (
          <form key={s} action={setContentStatusAction.bind(null, content.id, s)}>
            <button
              type="submit"
              disabled={content.status === s}
              className={`text-xs rounded-full px-3 py-1.5 border ${
                content.status === s ? "bg-brand-500 text-white border-brand-500 cursor-default" : "border-gray-300 text-ink hover:border-brand-300"
              }`}
            >
              {s === "DRAFT" ? "Rascunho" : s === "REVIEW" ? "Em revisão" : s === "PUBLISHED" ? "Publicar" : "Arquivar"}
            </button>
          </form>
        ))}
        <form action={boundDelete} className="ml-auto">
          <button type="submit" className="text-xs text-brand-600 hover:underline">Excluir conteúdo</button>
        </form>
      </div>
      {content.status === "PUBLISHED" && (
        <p className="text-xs text-muted -mt-4">Este conteúdo já está visível para os alunos.</p>
      )}

      {/* Edição de texto */}
      <form action={boundUpdate} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <p className="text-sm font-semibold text-ink">Conteúdo</p>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Título</label>
          <input name="title" defaultValue={content.title} required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Subtítulo</label>
          <input name="subtitle" defaultValue={content.subtitle ?? ""} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Resumo</label>
          <input name="summary" defaultValue={content.summary ?? ""} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Texto</label>
          <textarea name="body" defaultValue={content.body} required rows={8} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
          Salvar alterações
        </button>
      </form>

      {/* Material associado */}
      {content.materials.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-xl p-6">
          <p className="text-sm font-semibold text-ink mb-3">PDF original associado</p>
          {content.materials.map((m) => (
            <a key={m.id} href={m.filePath} target="_blank" rel="noreferrer" className="text-sm text-brand-600 hover:underline block">
              {m.title}
            </a>
          ))}
        </div>
      )}

      {/* Questões */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <p className="text-sm font-semibold text-ink mb-4">Quiz</p>

        {!content.quiz ? (
          <form action={ensureQuizAction.bind(null, content.id)}>
            <button type="submit" className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:border-brand-300">
              Criar quiz para este conteúdo
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            {content.quiz.questions.length === 0 ? (
              <p className="text-sm text-muted">Nenhuma questão cadastrada ainda.</p>
            ) : (
              <div className="space-y-2">
                {content.quiz.questions.map((q, qi) => (
                  <div key={q.id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex justify-between items-start gap-3">
                      <p className="text-sm text-ink"><span className="text-muted">{qi + 1}.</span> {q.statement}</p>
                      <form action={deleteQuestionAction.bind(null, content.id, q.id)}>
                        <button type="submit" className="text-xs text-brand-600 hover:underline shrink-0">Remover</button>
                      </form>
                    </div>
                    <ul className="mt-2 space-y-0.5">
                      {q.answers.map((a) => (
                        <li key={a.id} className={`text-xs ${a.isCorrect ? "text-green-700 font-medium" : "text-muted"}`}>
                          {a.isCorrect ? "✓ " : "· "}{a.text}
                        </li>
                      ))}
                    </ul>
                    {q.topic && <p className="text-xs text-brand-600 mt-1">Tópico: {q.topic}</p>}
                  </div>
                ))}
              </div>
            )}

            <details className="border border-dashed border-gray-300 rounded-lg p-4">
              <summary className="text-sm font-medium text-ink cursor-pointer">Adicionar questão</summary>
              <form action={addQuestionAction.bind(null, content.id, content.quiz.id)} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">Enunciado</label>
                  <textarea name="statement" required rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                </div>
                <div className="grid sm:grid-cols-2 gap-2">
                  {[0, 1, 2, 3].map((i) => (
                    <input key={i} name={`option${i}`} placeholder={`Alternativa ${String.fromCharCode(65 + i)}`} required={i < 2} className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">Alternativa correta</label>
                  <select name="correctIndex" className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
                    {[0, 1, 2, 3].map((i) => <option key={i} value={i}>{String.fromCharCode(65 + i)}</option>)}
                  </select>
                </div>
                <div className="grid sm:grid-cols-3 gap-2">
                  <input name="topic" placeholder="Tópico (opcional)" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                  <select name="difficulty" defaultValue="medio" className="rounded-lg border border-gray-300 px-3 py-2 text-sm">
                    <option value="facil">Fácil</option>
                    <option value="medio">Médio</option>
                    <option value="dificil">Difícil</option>
                  </select>
                  <input name="explanation" placeholder="Explicação (opcional)" className="rounded-lg border border-gray-300 px-3 py-2 text-sm" />
                </div>
                <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
                  Adicionar questão
                </button>
              </form>
            </details>
          </div>
        )}
      </div>

      {/* Flashcards */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <p className="text-sm font-semibold text-ink mb-4">Flashcards</p>
        {content.flashcards.length === 0 ? (
          <p className="text-sm text-muted mb-4">Nenhum flashcard cadastrado ainda.</p>
        ) : (
          <div className="space-y-2 mb-4">
            {content.flashcards.map((f) => (
              <div key={f.id} className="border border-gray-200 rounded-lg p-3 flex justify-between items-start gap-3">
                <div>
                  <p className="text-sm font-medium text-ink">{f.front}</p>
                  <p className="text-xs text-muted">{f.back}</p>
                </div>
                <form action={deleteFlashcardAction.bind(null, content.id, f.id)}>
                  <button type="submit" className="text-xs text-brand-600 hover:underline shrink-0">Remover</button>
                </form>
              </div>
            ))}
          </div>
        )}
        <details className="border border-dashed border-gray-300 rounded-lg p-4">
          <summary className="text-sm font-medium text-ink cursor-pointer">Adicionar flashcard</summary>
          <form action={addFlashcardAction.bind(null, content.id)} className="mt-4 space-y-3">
            <input name="front" placeholder="Frente (pergunta ou termo)" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <textarea name="back" placeholder="Verso (resposta ou definição)" required rows={2} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
              Adicionar
            </button>
          </form>
        </details>
      </div>

      {/* Referências */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <p className="text-sm font-semibold text-ink mb-4">Referências</p>
        {content.references.length === 0 ? (
          <p className="text-sm text-muted mb-4">Nenhuma referência cadastrada ainda.</p>
        ) : (
          <div className="space-y-2 mb-4">
            {content.references.map((r) => (
              <div key={r.id} className="border border-gray-200 rounded-lg p-3 flex justify-between items-start gap-3">
                <p className="text-sm text-ink">
                  <span className="text-xs uppercase text-brand-600 mr-2">{r.type}</span>{r.citation}
                </p>
                <form action={deleteReferenceAction.bind(null, content.id, r.id)}>
                  <button type="submit" className="text-xs text-brand-600 hover:underline shrink-0">Remover</button>
                </form>
              </div>
            ))}
          </div>
        )}
        <details className="border border-dashed border-gray-300 rounded-lg p-4">
          <summary className="text-sm font-medium text-ink cursor-pointer">Adicionar referência</summary>
          <form action={addReferenceAction.bind(null, content.id)} className="mt-4 space-y-3">
            <select name="type" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
              {REFERENCE_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
            <input name="citation" placeholder="Citação completa" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <input name="url" placeholder="URL (opcional)" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
            <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
              Adicionar
            </button>
          </form>
        </details>
      </div>
    </div>
  );
}
