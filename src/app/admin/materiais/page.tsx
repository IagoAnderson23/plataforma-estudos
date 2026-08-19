import { db } from "@/lib/db";
import { StatusPill, EmptyState } from "@/components/ui";
import { UploadForm } from "./upload-form";
import { setMaterialStatusAction, toggleMaterialPublicAction, linkMaterialToContentAction, deleteMaterialAction } from "./actions";

export default async function AdminMateriaisPage() {
  const subjects = await db.subject.findMany({
    orderBy: { name: "asc" },
    include: { modules: { orderBy: { name: "asc" } } },
  });

  const materials = await db.material.findMany({
    orderBy: { createdAt: "desc" },
    include: { subject: true, module: true, content: true },
  });

  const contentsBySubject = await db.content.findMany({
    select: { id: true, title: true, module: { select: { subjectId: true } } },
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Materiais</h1>
        <p className="text-sm text-muted mt-1">Envie PDFs e associe-os a disciplinas, módulos e conteúdos.</p>
      </div>

      <UploadForm subjects={subjects} />

      {materials.length === 0 ? (
        <EmptyState title="Nenhum material enviado" description="Envie o primeiro PDF usando o formulário acima." />
      ) : (
        <div className="space-y-3">
          {materials.map((m) => {
            const candidateContents = contentsBySubject.filter((c) => c.module.subjectId === m.subjectId);
            return (
              <div key={m.id} className="bg-white border border-gray-200 rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-ink truncate">{m.title}</p>
                    <p className="text-xs text-muted">{m.subject.name}{m.module ? ` → ${m.module.name}` : ""}</p>
                    <a href={m.filePath} target="_blank" rel="noreferrer" className="text-xs text-brand-600 hover:underline">
                      Ver arquivo
                    </a>
                  </div>
                  <StatusPill status={m.status} />
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                  {(["REVIEW", "PUBLISHED", "ARCHIVED"] as const).map((s) => (
                    <form key={s} action={setMaterialStatusAction.bind(null, m.id, s)}>
                      <button
                        type="submit"
                        disabled={m.status === s}
                        className={`text-xs rounded-full px-3 py-1 border ${
                          m.status === s ? "bg-brand-500 text-white border-brand-500" : "border-gray-300 text-ink hover:border-brand-300"
                        }`}
                      >
                        {s === "REVIEW" ? "Em revisão" : s === "PUBLISHED" ? "Publicado" : "Arquivado"}
                      </button>
                    </form>
                  ))}

                  <form action={toggleMaterialPublicAction.bind(null, m.id, m.publicToStudents)}>
                    <button type="submit" className="text-xs rounded-full px-3 py-1 border border-gray-300 text-ink hover:border-brand-300">
                      {m.publicToStudents ? "Visível para alunos" : "Tornar visível para alunos"}
                    </button>
                  </form>

                  <form action={async (formData: FormData) => {
                    "use server";
                    await linkMaterialToContentAction(m.id, String(formData.get("contentId") || ""));
                  }} className="flex items-center gap-1">
                    <select name="contentId" defaultValue={m.contentId ?? ""} className="text-xs rounded-lg border border-gray-300 px-2 py-1">
                      <option value="">Sem conteúdo associado</option>
                      {candidateContents.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                    </select>
                    <button type="submit" className="text-xs text-brand-600 hover:underline">Associar</button>
                  </form>

                  <form action={deleteMaterialAction.bind(null, m.id)} className="ml-auto">
                    <button type="submit" className="text-xs text-brand-600 hover:underline">Excluir</button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
