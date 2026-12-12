'use client';

interface StatusBadgeProps {
  status: string;
}

const STATUS_STYLE_MAP: Record<string, string> = {
  New: 'bg-[#4C8C8A]/15 text-[#10243A] dark:text-[#D9C8A7] border-[#4C8C8A]/30',
  Contacted: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  InProgress: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25',
  WaitingForCustomer: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25',
  Quoted: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  Confirmed: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  Published: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  Completed: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25',
  Draft: 'bg-[#10243A]/10 dark:bg-white/10 text-[#5A636C] dark:text-[#B5C0CC] border-[#10243A]/15 dark:border-white/15',
  Cancelled: 'bg-red-500/12 text-red-700 dark:text-red-300 border-red-500/25',
  Archived: 'bg-[#10243A]/10 dark:bg-white/10 text-[#5A636C] dark:text-[#B5C0CC] border-[#10243A]/15 dark:border-white/15',
  Pending: 'bg-amber-500/12 text-amber-800 dark:text-amber-300 border-amber-500/25',
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const tone =
    STATUS_STYLE_MAP[status] ??
    'bg-[#10243A]/10 dark:bg-white/10 text-[#10243A] dark:text-[#F7F4ED] border-[#10243A]/15 dark:border-white/15';

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap ${tone}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
