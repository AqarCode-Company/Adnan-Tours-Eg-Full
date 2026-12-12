import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export interface BreadcrumbEntry {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbEntry[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-[#5A636C] dark:text-[#B5C0CC]">
      {items.map((item, idx) => (
        <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-1.5">
          {idx > 0 && <ChevronRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />}
          {item.href ? (
            <Link href={item.href} className="hover:text-[#4C8C8A] transition-colors">
              {item.label}
            </Link>
          ) : (
            <span className="font-medium text-[#10243A] dark:text-[#F7F4ED]">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
