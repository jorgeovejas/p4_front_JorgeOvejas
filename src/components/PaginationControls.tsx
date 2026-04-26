type PaginationControlsProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

export function PaginationControls({ page, totalPages, onChange }: PaginationControlsProps) {
  const canGoPrev = page > 1;
  const canGoNext = page < totalPages;

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--muted)]">
      <button
        type="button"
        className="pill cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!canGoPrev}
        onClick={() => onChange(page - 1)}
      >
        Anterior
      </button>
      <span>
        Pagina {Math.min(page, Math.max(totalPages, 1))} de {Math.max(totalPages, 1)}
      </span>
      <button
        type="button"
        className="pill cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!canGoNext}
        onClick={() => onChange(page + 1)}
      >
        Siguiente
      </button>
    </div>
  );
}
