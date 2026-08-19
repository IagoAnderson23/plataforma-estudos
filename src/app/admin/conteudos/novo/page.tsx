import { db } from "@/lib/db";
import { createContentAction } from "../actions";

export default async function NovoConteudoPage({ searchParams }: { searchParams: { moduleId?: string } }) {
  const modules = await db.module.findMany({
    orderBy: [{ subject: { name: "asc" } }, { name: "asc" }],
    include: { subject: true },
  });

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Novo conteúdo</h1>
        <p className="text-sm text-muted mt-1">
          Criado manualmente. Fica como rascunho até você publicar.
        </p>
      </div>

      <form action={createContentAction} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Módulo</label>
          <select
            name="moduleId"
            required
            defaultValue={searchParams.moduleId || ""}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="" disabled>Selecione um módulo</option>
            {modules.map((m) => (
              <option key={m.id} value={m.id}>{m.subject.name} → {m.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Título</label>
          <input name="title" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Subtítulo (opcional)</label>
          <input name="subtitle" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Resumo (opcional)</label>
          <input name="summary" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink mb-1">Texto do conteúdo</label>
          <textarea name="body" required rows={10} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
        </div>
        <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
          Criar conteúdo
        </button>
      </form>
    </div>
  );
}
