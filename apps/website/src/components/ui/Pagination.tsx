'use client';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  prevLabel?: string;
  nextLabel?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  prevLabel = 'Previous',
  nextLabel = 'Next',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between gap-4 pt-6 border-t border-[#10243A]/10 dark:border-white/10">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3.5 py-2 text-xs font-medium disabled:opacity-40"
      >
        {prevLabel}
      </button>
      <span className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3.5 py-2 text-xs font-medium disabled:opacity-40"
      >
        {nextLabel}
      </button>
    </div>
  );
}
