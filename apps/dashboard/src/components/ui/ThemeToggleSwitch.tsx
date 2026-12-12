'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const THEME_STORAGE_KEY = 'adnan_theme';

interface ThemeToggleSwitchProps {
  label?: string;
}

export function ThemeToggleSwitch({ label = 'Dark mode' }: ThemeToggleSwitchProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialDark = saved ? saved === 'dark' : prefersDark;
    setIsDark(initialDark);
    document.documentElement.classList.toggle('dark', initialDark);

    const onStorage = (event: StorageEvent) => {
      if (event.key === THEME_STORAGE_KEY && event.newValue) {
        const syncedDark = event.newValue === 'dark';
        setIsDark(syncedDark);
        document.documentElement.classList.toggle('dark', syncedDark);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const toggle = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    document.documentElement.classList.toggle('dark', nextDark);
    window.localStorage.setItem(THEME_STORAGE_KEY, nextDark ? 'dark' : 'light');
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      onClick={toggle}
      className="group inline-flex items-center gap-2 rounded-full border border-[#10243A]/15 dark:border-[#D9C8A7]/25 bg-[#F7F4ED] dark:bg-[#0B1827] px-2 py-1 text-xs font-medium text-[#10243A] dark:text-[#F7F4ED] transition-colors hover:border-[#4C8C8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4C8C8A]"
    >
      <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-[#10243A]/15 dark:bg-[#4C8C8A]/45 transition-colors">
        <span
          className={`inline-flex h-4 w-4 items-center justify-center rounded-full bg-white dark:bg-[#D9C8A7] text-[#10243A] shadow-xs transition-transform duration-200 ${
            isDark ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0.5 rtl:-translate-x-0.5'
          }`}
        >
          {isDark ? <Moon className="h-2.5 w-2.5" /> : <Sun className="h-2.5 w-2.5" />}
        </span>
      </span>
      <span className="hidden xl:inline whitespace-nowrap pe-1">
        {isDark ? 'Dark' : 'Light'}
      </span>
    </button>
  );
}
