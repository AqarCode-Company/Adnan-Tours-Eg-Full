import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

export function PrimaryButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#10243A] transition-transform duration-150 active:scale-[0.98] hover:opacity-90 disabled:opacity-50 whitespace-nowrap shrink-0 ${className}`}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-[#10243A]/20 dark:border-[#D9C8A7]/30 px-5 py-2.5 text-sm font-semibold text-[#10243A] dark:text-[#F7F4ED] transition-colors duration-150 hover:bg-[#10243A]/5 dark:hover:bg-white/10 disabled:opacity-50 whitespace-nowrap shrink-0 ${className}`}
    >
      {children}
    </button>
  );
}
