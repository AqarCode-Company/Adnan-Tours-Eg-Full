'use client';

interface DataPaginationProps {
  page: number;
  totalPages: number;
  totalCount?: number;
  onPageChange: (nextPage: number) => void;
}

export function DataPagination({ page, totalPages, totalCount, onPageChange }: DataPaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-[#5A636C] dark:text-[#B5C0CC]">
      <span className="tabular-nums">
        Page {page} of {totalPages}
        {typeof totalCount === 'number' ? ` · ${totalCount} records` : ''}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3 py-1.5 font-medium disabled:opacity-40 hover:border-[#4C8C8A]"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3 py-1.5 font-medium disabled:opacity-40 hover:border-[#4C8C8A]"
        >
          Next
        </button>
      </div>
    </div>
  );
}
