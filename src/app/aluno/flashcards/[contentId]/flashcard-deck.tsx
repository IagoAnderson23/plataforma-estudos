"use client";

import { useState } from "react";
import Link from "next/link";
import { rateFlashcardAction } from "../actions";

type Card = { id: string; front: string; back: string; difficulty: "EASY" | "MEDIUM" | "HARD" | null };

const DIFFICULTY_OPTIONS: { value: "HARD" | "MEDIUM" | "EASY"; label: string; className: string }[] = [
  { value: "HARD", label: "Difícil", className: "border-brand-500 text-brand-700 hover:bg-brand-50" },
  { value: "MEDIUM", label: "Médio", className: "border-yellow-500 text-yellow-700 hover:bg-yellow-50" },
  { value: "EASY", label: "Fácil", className: "border-green-500 text-green-700 hover:bg-green-50" },
];

export function FlashcardDeck({ contentId, cards }: { contentId: string; cards: Card[] }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [rated, setRated] = useState<Record<string, string>>(
    Object.fromEntries(cards.filter((c) => c.difficulty).map((c) => [c.id, c.difficulty as string]))
  );

  const card = cards[index];
  const isLast = index === cards.length - 1;

  async function rate(value: "HARD" | "MEDIUM" | "EASY") {
    setRated((prev) => ({ ...prev, [card.id]: value }));
    await rateFlashcardAction(card.id, value);
    if (!isLast) {
      setFlipped(false);
      setIndex((i) => i + 1);
    }
  }

  return (
    <div className="space-y-5">
      <p className="text-xs text-muted">Carta {index + 1} de {cards.length}</p>

      <div
        onClick={() => setFlipped((f) => !f)}
        className="cursor-pointer bg-white border border-gray-200 rounded-xl min-h-[200px] flex items-center justify-center text-center p-8"
      >
        <div>
          <p className="text-xs uppercase tracking-wide text-muted mb-3">{flipped ? "Resposta" : "Pergunta"}</p>
          <p className="text-lg font-medium text-ink">{flipped ? card.back : card.front}</p>
          {!flipped && <p className="text-xs text-muted mt-4">Clique no card para ver a resposta</p>}
        </div>
      </div>

      {flipped && (
        <div>
          <p className="text-sm text-muted mb-2 text-center">Você domina este conteúdo?</p>
          <div className="flex justify-center gap-3">
            {DIFFICULTY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => rate(opt.value)}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${opt.className}`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex justify-between items-center pt-2">
        <button
          type="button"
          onClick={() => { setFlipped(false); setIndex((i) => Math.max(0, i - 1)); }}
          disabled={index === 0}
          className="text-sm text-brand-600 hover:underline disabled:opacity-40 disabled:no-underline"
        >
          ← anterior
        </button>
        {isLast && rated[card.id] ? (
          <Link href="/aluno/progresso" className="text-sm rounded-lg bg-brand-500 text-white px-4 py-2 font-medium hover:bg-brand-600">
            Concluir revisão
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => { setFlipped(false); setIndex((i) => Math.min(cards.length - 1, i + 1)); }}
            disabled={isLast}
            className="text-sm text-brand-600 hover:underline disabled:opacity-40 disabled:no-underline"
          >
            próxima →
          </button>
        )}
      </div>
    </div>
  );
}
