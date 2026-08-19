"use client";

import { useFormState, useFormStatus } from "react-dom";
import { createStudentAction } from "./actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600 disabled:opacity-60"
    >
      {pending ? "Cadastrando..." : "Cadastrar aluno"}
    </button>
  );
}

export function StudentForm() {
  const [state, formAction] = useFormState(createStudentAction, undefined);

  return (
    <form action={formAction} className="bg-white border border-gray-200 rounded-xl p-6 space-y-4">
      <p className="text-sm font-semibold text-ink">Novo aluno</p>
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-ink mb-1">Nome</label>
          <input name="name" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink mb-1">E-mail</label>
          <input name="email" type="email" required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink mb-1">Matrícula (opcional)</label>
          <input name="matricula" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium text-ink mb-1">Senha provisória</label>
          <input name="password" type="text" required minLength={6} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm" />
        </div>
      </div>
      {state?.error && (
        <p role="alert" className="text-sm text-brand-700 bg-brand-50 border border-brand-200 rounded-lg px-3 py-2">
          {state.error}
        </p>
      )}
      {state?.success && (
        <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-3 py-2">
          Aluno cadastrado com sucesso.
        </p>
      )}
      <SubmitButton />
    </form>
  );
}
