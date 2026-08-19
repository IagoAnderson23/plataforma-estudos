export function ProgressBar({ percentage, colorClass = "bg-brand-500" }: { percentage: number; colorClass?: string }) {
  const safe = Math.max(0, Math.min(100, percentage));
  return (
    <div className="progress-track" role="progressbar" aria-valuenow={safe} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full transition-all ${colorClass}`} style={{ width: `${safe}%` }} />
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-gray-100 text-gray-700",
  REVIEW: "bg-yellow-100 text-yellow-800",
  PUBLISHED: "bg-green-100 text-green-800",
  ARCHIVED: "bg-gray-200 text-gray-600",
  PROCESSING: "bg-blue-100 text-blue-800",
};

const STATUS_LABELS: Record<string, string> = {
  DRAFT: "Rascunho",
  REVIEW: "Em revisão",
  PUBLISHED: "Publicado",
  ARCHIVED: "Arquivado",
  PROCESSING: "Processando",
};

export function StatusPill({ status }: { status: string }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status] || "bg-gray-100 text-gray-700"}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl px-4 py-3">
      <p className="text-2xl font-semibold text-ink">{value}</p>
      <p className="text-xs text-muted mt-0.5">{label}</p>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="text-center border border-dashed border-gray-300 rounded-xl py-12 px-6">
      <p className="font-medium text-ink">{title}</p>
      <p className="text-sm text-muted mt-1">{description}</p>
    </div>
  );
}
