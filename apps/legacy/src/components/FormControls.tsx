import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Minus,
  Plus,
  X,
} from 'lucide-react';
import { useApp } from '../lib/app-context';
import { SPRING_SNAPPY } from './MotionPrimitives';

/* ============================================================================
 * 1. DatePickerField — Bilingual RTL/LTR, Theme-Aware, Animated Calendar
 * ============================================================================ */

function parseIsoDate(iso?: string): Date | null {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  if (Number.isNaN(dt.getTime())) return null;
  return dt;
}

function toIsoDate(dt: Date): string {
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function DatePickerField({
  value,
  onChange,
  label,
  placeholderAr = 'اختر التاريخ',
  placeholderEn = 'Select date',
  minDate,
  disabled = false,
  className = '',
  triggerClassName = '',
  alignEnd = false,
}: {
  value: string;
  onChange: (nextIso: string) => void;
  label?: string;
  placeholderAr?: string;
  placeholderEn?: string;
  minDate?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  alignEnd?: boolean;
}) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);
  const minParsed = useMemo(() => parseIsoDate(minDate), [minDate]);

  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => {
    const base = selectedDate ?? minParsed ?? new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  useEffect(() => {
    if (open) {
      const base = selectedDate ?? minParsed ?? new Date();
      setViewMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    }
  }, [open, selectedDate, minParsed]);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const formattedDisplay = useMemo(() => {
    if (!selectedDate) return '';
    return new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(selectedDate);
  }, [selectedDate, isAr]);

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat(isAr ? 'ar-EG' : 'en-US', {
      month: 'long',
      year: 'numeric',
    }).format(viewMonth);
  }, [viewMonth, isAr]);

  const weekdayLabels = useMemo(() => {
    return isAr
      ? ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س']
      : ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
  }, [isAr]);

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ date: Date | null; iso: string }> = [];

    for (let i = 0; i < firstDay; i++) {
      cells.push({ date: null, iso: `empty-start-${i}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      cells.push({ date: dt, iso: toIsoDate(dt) });
    }
    return cells;
  }, [viewMonth]);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);

  function stepMonth(delta: number) {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        <button
          id={id}
          type="button"
          disabled={disabled}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="dialog"
          className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border transition-colors text-start disabled:opacity-50 ${
            open
              ? 'border-[#4c8c8a] ring-2 ring-[#4c8c8a]/20'
              : 'border-[#10243a]/15 dark:border-[#d9c8a7]/25 hover:border-[#4c8c8a]/60'
          } ${triggerClassName}`}
        >
          <span className="flex items-center gap-2 min-w-0">
            <Calendar className="w-4 h-4 text-[#4c8c8a] shrink-0" />
            <span
              className={`truncate tabular-nums ${
                formattedDisplay
                  ? 'text-[#10243a] dark:text-[#f7f4ed] font-medium'
                  : 'text-[#5a636c] dark:text-[#94a3b8]'
              }`}
            >
              {formattedDisplay || (isAr ? placeholderAr : placeholderEn)}
            </span>
          </span>

          {value && !disabled ? (
            <span
              role="button"
              tabIndex={-1}
              aria-label={isAr ? 'مسح التاريخ' : 'Clear date'}
              onClick={(e) => {
                e.stopPropagation();
                onChange('');
              }}
              className="p-0.5 rounded-md text-[#5a636c] dark:text-[#b5c0cc] hover:text-[#10243a] dark:hover:text-white hover:bg-black/5 dark:hover:bg-white/10 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          ) : (
            <ChevronDown
              className={`w-3.5 h-3.5 text-[#5a636c] dark:text-[#b5c0cc] shrink-0 transition-transform duration-150 ${
                open ? 'rotate-180' : ''
              }`}
            />
          )}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={label || (isAr ? 'التقويم' : 'Calendar')}
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={SPRING_SNAPPY}
            className={`absolute z-50 mt-2 w-[292px] rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/25 shadow-2xl p-3.5 ${
              alignEnd ? 'end-0' : 'start-0'
            }`}
          >
            {/* Month Header */}
            <div className="flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15">
              <button
                type="button"
                onClick={() => stepMonth(-1)}
                aria-label={isAr ? 'الشهر السابق' : 'Previous month'}
                className="p-1.5 rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/20 hover:border-[#4c8c8a] text-[#10243a] dark:text-[#f7f4ed] transition-colors"
              >
                {isAr ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <span className="text-xs font-bold text-[#10243a] dark:text-[#f7f4ed]">
                {monthLabel}
              </span>
              <button
                type="button"
                onClick={() => stepMonth(1)}
                aria-label={isAr ? 'الشهر التالي' : 'Next month'}
                className="p-1.5 rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/20 hover:border-[#4c8c8a] text-[#10243a] dark:text-[#f7f4ed] transition-colors"
              >
                {isAr ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>

            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1 mb-1.5">
              {weekdayLabels.map((wd) => (
                <div
                  key={wd}
                  className="text-center text-[11px] font-bold text-[#5a636c] dark:text-[#b5c0cc] py-1"
                >
                  {wd}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {calendarDays.map((cell) => {
                if (!cell.date) {
                  return <div key={cell.iso} className="h-8" />;
                }
                const isSelected = value === cell.iso;
                const isToday = todayIso === cell.iso;
                const isBeforeMin = Boolean(minDate && cell.iso < minDate);

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={isBeforeMin}
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                    className={`h-8 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                      isSelected
                        ? 'bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold shadow-xs'
                        : isBeforeMin
                          ? 'text-[#5a636c]/35 dark:text-[#b5c0cc]/30 cursor-not-allowed'
                          : isToday
                            ? 'border border-[#4c8c8a] text-[#4c8c8a] font-bold hover:bg-[#4c8c8a]/10'
                            : 'text-[#252b31] dark:text-[#f7f4ed] hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827]'
                    }`}
                  >
                    {cell.date.getDate()}
                  </button>
                );
              })}
            </div>

            {/* Footer quick actions */}
            <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[11px]">
              <button
                type="button"
                disabled={Boolean(minDate && todayIso < minDate)}
                onClick={() => {
                  onChange(todayIso);
                  setOpen(false);
                }}
                className="font-bold text-[#4c8c8a] hover:underline disabled:opacity-40"
              >
                {isAr ? 'اليوم' : 'Today'}
              </button>
              {value && (
                <button
                  type="button"
                  onClick={() => {
                    onChange('');
                    setOpen(false);
                  }}
                  className="text-[#5a636c] dark:text-[#b5c0cc] hover:underline"
                >
                  {isAr ? 'إلغاء التحديد' : 'Clear'}
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * 2. SelectField — Custom Rounded Bilingual Animated Dropdown
 * ============================================================================ */

export interface SelectOption {
  value: string;
  label: string;
}

export function SelectField({
  value,
  onChange,
  options,
  label,
  placeholder,
  className = '',
  triggerClassName = '',
  disabled = false,
}: {
  value: string;
  onChange: (nextValue: string) => void;
  options: SelectOption[];
  label?: string;
  placeholder?: string;
  className?: string;
  triggerClassName?: string;
  disabled?: boolean;
}) {
  const id = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const selected = useMemo(
    () => options.find((o) => o.value === value) ?? null,
    [options, value],
  );

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointer);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]"
        >
          {label}
        </label>
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border transition-colors text-start disabled:opacity-50 ${
          open
            ? 'border-[#4c8c8a] ring-2 ring-[#4c8c8a]/20'
            : 'border-[#10243a]/15 dark:border-[#d9c8a7]/20 hover:border-[#4c8c8a]/60'
        } ${triggerClassName}`}
      >
        <span
          className={`truncate ${
            selected
              ? 'text-[#10243a] dark:text-[#f7f4ed] font-medium'
              : 'text-[#5a636c] dark:text-[#94a3b8]'
          }`}
        >
          {selected ? selected.label : placeholder || ''}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#5a636c] dark:text-[#b5c0cc] shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={SPRING_SNAPPY}
            className="absolute z-50 mt-1.5 w-full min-w-[180px] max-h-60 overflow-y-auto rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/25 shadow-2xl p-1.5 space-y-0.5"
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-start transition-colors ${
                      isSelected
                        ? 'bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a]'
                        : 'text-[#252b31] dark:text-[#f7f4ed] hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827]'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ============================================================================
 * 3. NumberStepper — Tactile Counter for Travelers & Quantities
 * ============================================================================ */

export function NumberStepper({
  value,
  onChange,
  label,
  min = 0,
  max = 99,
  className = '',
}: {
  value: number;
  onChange: (next: number) => void;
  label?: string;
  min?: number;
  max?: number;
  className?: string;
}) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]">
          {label}
        </label>
      )}
      <div className="flex items-center justify-between px-2 py-1.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label="Decrease"
          className="w-7 h-7 rounded-lg flex items-center justify-center bg-white dark:bg-[#10243a] border border-[#10243a]/12 dark:border-[#d9c8a7]/20 text-[#10243a] dark:text-[#f7f4ed] hover:border-[#4c8c8a] disabled:opacity-35 transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </motion.button>
        <span className="text-sm font-bold tabular-nums px-2 text-[#10243a] dark:text-[#f7f4ed]">
          {value}
        </span>
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label="Increase"
          className="w-7 h-7 rounded-lg flex items-center justify-center bg-white dark:bg-[#10243a] border border-[#10243a]/12 dark:border-[#d9c8a7]/20 text-[#10243a] dark:text-[#f7f4ed] hover:border-[#4c8c8a] disabled:opacity-35 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" />
        </motion.button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. DetailSkeleton — Reusable Loading Placeholder for Detail Pages
 * ============================================================================ */

export function DetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 space-y-8 animate-pulse">
      <div className="h-4 w-48 rounded-lg bg-[#10243a]/10 dark:bg-white/10" />
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[16/10] rounded-2xl bg-[#10243a]/10 dark:bg-white/10" />
          <div className="h-8 w-2/3 rounded-xl bg-[#10243a]/10 dark:bg-white/10" />
          <div className="h-24 w-full rounded-xl bg-[#10243a]/10 dark:bg-white/10" />
        </div>
        <div className="lg:col-span-5 space-y-4">
          <div className="h-24 rounded-2xl bg-[#10243a]/10 dark:bg-white/10" />
          <div className="h-96 rounded-2xl bg-[#10243a]/10 dark:bg-white/10" />
        </div>
      </div>
    </div>
  );
}
