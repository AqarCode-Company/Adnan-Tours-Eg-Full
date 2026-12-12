import Link from 'next/link';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export function Breadcrumbs({ items }: { items: BreadcrumbItem[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((item, idx) => (
          <li key={idx} className="inline-flex items-center gap-2">
            {idx > 0 && <span aria-hidden="true">/</span>}
            {item.href ? (
              <Link href={item.href} className="hover:text-[#10243A] dark:hover:text-[#F7F4ED]">
                {item.label}
              </Link>
            ) : (
              <span className="font-medium text-[#10243A] dark:text-[#F7F4ED]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
