'use client';

interface FilterBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  options?: Array<{ value: string; label: string }>;
  selectedOption?: string;
  onOptionChange?: (value: string) => void;
  allLabel?: string;
}

export function FilterBar({
  search,
  onSearchChange,
  searchPlaceholder,
  options,
  selectedOption = '',
  onOptionChange,
  allLabel = 'All',
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-4">
      <input
        type="search"
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder={searchPlaceholder}
        className="flex-1 min-w-[200px] rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2 text-sm"
      />
      {options && onOptionChange && (
        <select
          value={selectedOption}
          onChange={(e) => onOptionChange(e.target.value)}
          className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2 text-sm"
        >
          <option value="">{allLabel}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}
    </div>
  );
}
