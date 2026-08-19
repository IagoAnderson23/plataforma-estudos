import { db } from "@/lib/db";
import { getOverallProgress, getQuizPerformance } from "@/lib/progress";
import { EmptyState } from "@/components/ui";
import { StudentForm } from "./student-form";
import { toggleStudentActiveAction } from "./actions";

export default async function AdminAlunosPage() {
  const students = await db.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { createdAt: "desc" },
  });

  const withPerformance = await Promise.all(
    students.map(async (s: (typeof students)[number]) => ({
      student: s,
      progress: await getOverallProgress(s.id),
      quiz: await getQuizPerformance(s.id),
    }))
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-ink">Alunos</h1>
        <p className="text-sm text-muted mt-1">Cadastre novos alunos e acompanhe o desempenho geral.</p>
      </div>

      <StudentForm />

      {withPerformance.length === 0 ? (
        <EmptyState title="Nenhum aluno cadastrado" description="Cadastre o primeiro aluno usando o formulário acima." />
      ) : (
        <div className="grid gap-2">
          {withPerformance.map(({ student, progress, quiz }) => (
            <div key={student.id} className="bg-white border border-gray-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-ink truncate">{student.name}</p>
                <p className="text-xs text-muted truncate">{student.email}{student.matricula ? ` · matrícula ${student.matricula}` : ""}</p>
              </div>
              <div className="text-right text-xs text-muted hidden sm:block">
                <p>{progress.percentage}% concluído</p>
                <p>{quiz.accuracy}% de acerto</p>
              </div>
              <form action={toggleStudentActiveAction.bind(null, student.id, student.active)}>
                <button
                  type="submit"
                  className={`text-xs rounded-full px-3 py-1 border ${
                    student.active ? "border-gray-300 text-ink hover:border-brand-300" : "border-brand-300 text-brand-700 bg-brand-50"
                  }`}
                >
                  {student.active ? "Desativar" : "Reativar"}
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
