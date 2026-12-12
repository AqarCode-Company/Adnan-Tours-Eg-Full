'use client';

interface TimelineEntry {
  id: string;
  title: string;
  subtitle?: string;
  timestamp: string;
}

export function TimelineFeed({ entries, emptyLabel = 'No timeline entries recorded yet.' }: { entries: TimelineEntry[]; emptyLabel?: string }) {
  if (entries.length === 0) {
    return <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{emptyLabel}</p>;
  }

  return (
    <ol className="space-y-3">
      {entries.map((entry) => (
        <li key={entry.id} className="flex items-start gap-3 text-xs">
          <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#4C8C8A]" aria-hidden="true" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <p className="font-medium text-[#10243A] dark:text-[#F7F4ED]">{entry.title}</p>
            {entry.subtitle && (
              <p className="text-[#5A636C] dark:text-[#B5C0CC]">{entry.subtitle}</p>
            )}
            <p className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
              {new Date(entry.timestamp).toLocaleString()}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
