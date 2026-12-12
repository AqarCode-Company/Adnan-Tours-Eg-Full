import Link from 'next/link';

export function EmptyState({
  title,
  description,
  ctaHref,
  ctaLabel,
}: {
  title: string;
  description: string;
  ctaHref?: string;
  ctaLabel?: string;
}) {
  return (
    <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-8 text-center space-y-3">
      <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">{title}</h3>
      <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] max-w-lg mx-auto">{description}</p>
      {ctaHref && ctaLabel && (
        <div className="pt-2">
          <Link
            href={ctaHref}
            className="inline-flex rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
          >
            {ctaLabel}
          </Link>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
  retryLabel = 'Retry',
}: {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 flex items-center justify-between gap-4">
      <p className="text-sm text-red-700 dark:text-red-300">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-lg border border-red-500/40 px-3 py-1.5 text-xs font-semibold text-red-700 dark:text-red-200"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-72 animate-pulse rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white/60 dark:bg-[#10243A]/60"
        />
      ))}
    </div>
  );
}
