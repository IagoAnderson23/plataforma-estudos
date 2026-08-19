import Link from "next/link";
import { db } from "@/lib/db";
import { StatusPill, EmptyState } from "@/components/ui";

export default async function AdminConteudosPage({ searchParams }: { searchParams: { status?: string } }) {
  const status = searchParams.status;
  const contents = await db.content.findMany({
    where: status ? { status: status as any } : undefined,
    orderBy: { updatedAt: "desc" },
    include: { module: { include: { subject: true } } },
  });

  const filters = [
    { value: undefined, label: "Todos" },
    { value: "DRAFT", label: "Rascunho" },
    { value: "REVIEW", label: "Em revisão" },
    { value: "PUBLISHED", label: "Publicado" },
    { value: "ARCHIVED", label: "Arquivado" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Conteúdos</h1>
        <p className="text-sm text-muted mt-1">Todos os conteúdos cadastrados na plataforma.</p>
      </div>

      <div className="flex gap-2 flex-wrap">
        {filters.map((f) => (
          <Link
            key={f.label}
            href={f.value ? `/admin/conteudos?status=${f.value}` : "/admin/conteudos"}
            className={`text-xs rounded-full px-3 py-1.5 border ${
              status === f.value ? "bg-brand-500 text-white border-brand-500" : "border-gray-300 text-ink hover:border-brand-300"
            }`}
          >
            {f.label}
          </Link>
        ))}
      </div>

      {contents.length === 0 ? (
        <EmptyState title="Nenhum conteúdo encontrado" description="Crie um conteúdo a partir de uma disciplina e um módulo." />
      ) : (
        <div className="grid gap-2">
          {contents.map((c) => (
            <Link
              key={c.id}
              href={`/admin/conteudos/${c.id}`}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-xl px-4 py-3 hover:border-brand-300 transition-colors"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">{c.title}</p>
                <p className="text-xs text-muted">{c.module.subject.name} → {c.module.name}</p>
              </div>
              <StatusPill status={c.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
