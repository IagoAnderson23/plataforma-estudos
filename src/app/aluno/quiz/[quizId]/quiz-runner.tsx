"use client";

import { useState } from "react";
import Link from "next/link";
import { checkAnswerAction, submitQuizAction } from "../actions";

type Answer = { id: string; text: string };
type Question = { id: string; statement: string; explanation: string | null; topic: string | null; answers: Answer[] };
type Feedback = { isCorrect: boolean; correctAnswerId: string | null; explanation: string | null };
type Result = { correct: number; total: number; percentage: number };

export function QuizRunner({ quizId, contentId, questions }: { quizId: string; contentId: string; questions: Question[] }) {
  const [index, setIndex] = useState(0);
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, Feedback>>({});
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const question = questions[index];
  const isLast = index === questions.length - 1;
  const currentFeedback = feedback[question.id];

  function selectAnswer(answerId: string) {
    if (currentFeedback) return;
    setSelections((prev) => ({ ...prev, [question.id]: answerId }));
  }

  async function confirmAnswer() {
    const answerId = selections[question.id];
    if (!answerId) return;
    setChecking(true);
    const outcome = await checkAnswerAction(question.id, answerId);
    setFeedback((prev) => ({ ...prev, [question.id]: outcome }));
    setChecking(false);
  }

  async function finishQuiz() {
    setSubmitting(true);
    const submission = questions.map((q) => ({ questionId: q.id, answerId: selections[q.id] || "" }));
    const outcome = await submitQuizAction(quizId, submission);
    setResult(outcome);
    setSubmitting(false);
  }

  if (result) {
    return (
      <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
        <p className="text-4xl font-semibold text-brand-600">{result.correct}/{result.total}</p>
        <p className="text-muted mt-1">{result.percentage}% de acerto nesta tentativa</p>
        <div className="flex justify-center gap-3 mt-6">
          <Link href={`/aluno/conteudo/${contentId}`} className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-ink hover:border-brand-300">
            Voltar ao conteúdo
          </Link>
          <Link href="/aluno/progresso" className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600">
            Ver meu progresso
          </Link>
        </div>
      </div>
    );
  }

  const selected = selections[question.id];

  return (
    <div className="space-y-4">
      <div className="flex justify-between text-xs text-muted">
        <span>Questão {index + 1} de {questions.length}</span>
      </div>
      <div className="progress-track">
        <div className="progress-fill" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>

      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <p className="font-medium text-ink mb-4">{question.statement}</p>
        <div className="space-y-2">
          {question.answers.map((a, i) => {
            let stateClass = "border-gray-200 hover:border-gray-300";
            if (currentFeedback) {
              if (a.id === currentFeedback.correctAnswerId) stateClass = "border-green-500 bg-green-50";
              else if (a.id === selected) stateClass = "border-brand-500 bg-brand-50";
            } else if (selected === a.id) {
              stateClass = "border-brand-500 bg-brand-50";
            }
            return (
              <button
                key={a.id}
                type="button"
                onClick={() => selectAnswer(a.id)}
                disabled={!!currentFeedback}
                className={`w-full flex items-center gap-3 text-left rounded-lg border px-4 py-2.5 text-sm transition-colors ${stateClass} disabled:cursor-default`}
              >
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gray-300 text-xs font-medium">
                  {String.fromCharCode(65 + i)}
                </span>
                {a.text}
              </button>
            );
          })}
        </div>

        {currentFeedback && (
          <div className="mt-4">
            <p className={`text-sm font-medium ${currentFeedback.isCorrect ? "text-green-700" : "text-brand-700"}`}>
              {currentFeedback.isCorrect ? "✓ Correto" : "✕ Incorreto"}
            </p>
            {currentFeedback.explanation && (
              <p className="text-sm text-muted mt-1 bg-gray-50 rounded-lg px-3 py-2">
                <span className="font-medium text-ink">Explicação: </span>{currentFeedback.explanation}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="flex justify-end gap-3">
        {!currentFeedback ? (
          <button
            type="button"
            onClick={confirmAnswer}
            disabled={!selected || checking}
            className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600 disabled:opacity-50"
          >
            {checking ? "Verificando..." : "Responder"}
          </button>
        ) : isLast ? (
          <button
            type="button"
            onClick={finishQuiz}
            disabled={submitting}
            className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600 disabled:opacity-60"
          >
            {submitting ? "Calculando..." : "Ver resultado"}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIndex((i) => i + 1)}
            className="rounded-lg bg-brand-500 text-white px-4 py-2 text-sm font-medium hover:bg-brand-600"
          >
            Próxima questão
          </button>
        )}
      </div>
    </div>
  );
}
