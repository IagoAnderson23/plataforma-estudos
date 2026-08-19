import Link from "next/link";
import { db } from "@/lib/db";
import { EmptyState } from "@/components/ui";

export default async function BuscarPage({ searchParams }: { searchParams: { q?: string } }) {
  const query = (searchParams.q || "").trim();

  const results = query
    ? await db.content.findMany({
        where: {
          status: "PUBLISHED",
          OR: [
            { title: { contains: query } },
            { subtitle: { contains: query } },
            { body: { contains: query } },
            { summary: { contains: query } },
          ],
        },
        include: { module: { include: { subject: true } } },
        take: 20,
      })
    : [];

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Buscar</h1>
        <p className="text-sm text-muted mt-1">Pesquise por disciplina, módulo, conceito ou palavra-chave.</p>
      </div>

      <form className="flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Ex: hemoglobina"
          className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button type="submit" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
          Buscar
        </button>
      </form>

      {query && results.length === 0 && (
        <EmptyState title="Nada encontrado" description={`Não encontramos conteúdos publicados para "${query}".`} />
      )}

      <div className="grid gap-2">
        {results.map((content) => (
          <Link
            key={content.id}
            href={`/aluno/conteudo/${content.id}`}
            className="block bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-brand-300 transition-colors"
          >
            <p className="text-xs text-brand-600">{content.module.subject.name} → {content.module.name}</p>
            <p className="text-sm font-medium text-ink">{content.title}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
