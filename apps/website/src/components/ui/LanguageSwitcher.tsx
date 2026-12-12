'use client';

import Link from 'next/link';
import { Globe } from 'lucide-react';

interface LanguageSwitcherProps {
  href: string;
  label: string;
  onSwitch?: () => void;
}

export function LanguageSwitcher({ href, label, onSwitch }: LanguageSwitcherProps) {
  return (
    <Link
      href={href}
      onClick={onSwitch}
      className="hidden sm:inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-[#252B31] dark:text-[#F7F4ED] hover:bg-[#10243A]/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap shrink-0"
    >
      <Globe className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
