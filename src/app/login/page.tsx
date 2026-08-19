import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "./login-form";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect(session.role === "ADMIN" ? "/admin" : "/aluno");

  return (
    <main className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-brand-500 text-white font-semibold mb-3">
            E
          </div>
          <h1 className="text-xl font-semibold text-ink">Plataforma de Estudos</h1>
          <p className="text-sm text-muted mt-1">Entre com seu e-mail ou matrícula</p>
        </div>
        <LoginForm />
        <p className="text-xs text-muted text-center mt-6">
          Conta de teste do aluno: aluno@plataforma.local / estudante123
        </p>
      </div>
    </main>
  );
}
