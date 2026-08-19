import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { createModuleAction, deleteModuleAction } from "../actions";
import { StatusPill } from "@/components/ui";

export default async function AdminDisciplinaPage({ params }: { params: { subjectId: string } }) {
  const subject = await db.subject.findUnique({
    where: { id: params.subjectId },
    include: {
      modules: {
        orderBy: { order: "asc" },
        include: { contents: { orderBy: { order: "asc" } } },
      },
    },
  });
  if (!subject) notFound();

  const boundCreateModule = createModuleAction.bind(null, subject.id);

  return (
    <div className="space-y-8">
      <div>
        <Link href="/admin/disciplinas" className="text-sm text-brand-600 hover:underline">← Disciplinas</Link>
        <h1 className="text-2xl font-semibold text-ink mt-2">{subject.name}</h1>
        {subject.description && <p className="text-sm text-muted mt-1">{subject.description}</p>}
      </div>

      <form action={boundCreateModule} className="bg-white border border-gray-200 rounded-xl p-5 flex gap-3 items-end">
        <div className="flex-1">
          <label className="block text-sm font-medium text-ink mb-1">Novo módulo</label>
          <input name="name" required placeholder="Ex: Anemias" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
          Adicionar
        </button>
      </form>

      <div className="space-y-6">
        {subject.modules.map((module) => (
          <div key={module.id} className="bg-white border border-gray-200 rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-ink">{module.name}</p>
              <form action={deleteModuleAction.bind(null, subject.id, module.id)}>
                <button type="submit" className="text-xs text-brand-600 hover:underline">Excluir módulo</button>
              </form>
            </div>

            {module.contents.length === 0 ? (
              <p className="text-sm text-muted">Nenhum conteúdo neste módulo ainda.</p>
            ) : (
              <div className="grid gap-2">
                {module.contents.map((c) => (
                  <Link
                    key={c.id}
                    href={`/admin/conteudos/${c.id}`}
                    className="flex items-center justify-between border border-gray-200 rounded-lg px-3 py-2 hover:border-brand-300 transition-colors"
                  >
                    <span className="text-sm text-ink">{c.title}</span>
                    <StatusPill status={c.status} />
                  </Link>
                ))}
              </div>
            )}
            <Link
              href={`/admin/conteudos/novo?moduleId=${module.id}`}
              className="inline-block text-sm text-brand-600 hover:underline mt-3"
            >
              + Novo conteúdo neste módulo
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
