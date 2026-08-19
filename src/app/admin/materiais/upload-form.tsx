"use client";

import { useFormState, useFormStatus } from "react-dom";
import { uploadMaterialAction } from "./actions";

type Subject = { id: string; name: string; modules: { id: string; name: string }[] };

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600 disabled:opacity-60"
    >
      {pending ? "Enviando..." : "Processar material"}
    </button>
  );
}

export function UploadForm({ subjects }: { subjects: Subject[] }) {
  const [state, formAction] = useFormState(uploadMaterialAction, undefined);

  return (
    <form action={formAction} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
      <p className="text-sm font-semibold text-ink">Adicionar material</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink mb-1">Título</label>
          <input name="title" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink mb-1">Disciplina</label>
          <select name="subjectId" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm">
            <option value="">Selecione</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-medium text-ink mb-1">Descrição (opcional)</label>
        <input name="description" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
      </div>
      <div>
        <label className="block text-xs font-medium text-ink mb-1">Arquivo PDF</label>
        <input name="file" type="file" accept="application/pdf" required className="w-full text-sm" />
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-brand-700 bg-brand-50 border border-brand-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          Arquivo recebido e em revisão. Associe-o a um conteúdo na lista abaixo.
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
