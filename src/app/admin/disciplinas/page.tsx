import Link from "next/link";
import { db } from "@/lib/db";
import { createSubjectAction, deleteSubjectAction } from "./actions";
import { EmptyState } from "@/components/ui";

export default async function AdminDisciplinasPage() {
  const subjects = await db.subject.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { modules: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Disciplinas</h1>
        <p className="text-sm text-muted mt-1">Crie e organize as disciplinas disponíveis para os alunos.</p>
      </div>

      <form action={createSubjectAction} className="bg-white border border-gray-200 rounded-xl p-5 grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-1">
          <label className="block text-sm font-medium text-ink mb-1">Nome</label>
          <input name="name" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div className="sm:col-span-1">
          <label className="block text-sm font-medium text-ink mb-1">Descrição (opcional)</label>
          <input name="description" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div className="sm:col-span-2">
          <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
            Criar disciplina
          </button>
        </div>
      </form>

      {subjects.length === 0 ? (
        <EmptyState title="Nenhuma disciplina cadastrada" description="Crie a primeira disciplina para começar a organizar conteúdos." />
      ) : (
        <div className="grid gap-2">
          {subjects.map((s) => (
            <div key={s.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between">
              <Link href={`/admin/disciplinas/${s.id}`} className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">{s.name}</p>
                <p className="text-xs text-muted">{s._count.modules} {s._count.modules === 1 ? "módulo" : "módulos"}</p>
              </Link>
              <form action={deleteSubjectAction.bind(null, s.id)}>
                <button type="submit" className="text-xs text-brand-600 hover:underline">Excluir</button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
