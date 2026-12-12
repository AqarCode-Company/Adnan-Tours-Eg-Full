'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useDashboardAuth } from '@/lib/auth-context';

const QUICK_ROUTES = [
  { label: 'Inquiries Queue', href: '/dashboard/inquiries' },
  { label: 'Confirmed Bookings', href: '/dashboard/bookings' },
  { label: 'Hotels Catalog', href: '/dashboard/hotels' },
  { label: 'Trips & Itineraries', href: '/dashboard/trips' },
  { label: 'Car Rental Fleet', href: '/dashboard/cars' },
  { label: 'Flight Requests', href: '/dashboard/flights' },
  { label: 'Promotional Offers', href: '/dashboard/offers' },
  { label: 'Business Settings', href: '/dashboard/settings' },
];

export function GlobalSearchDialog() {
  const { api, user } = useDashboardAuth();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const searchInquiries = useQuery({
    queryKey: ['global-search-inquiries', query],
    queryFn: () => {
      const params = new URLSearchParams({ q: query.trim(), page: '1', pageSize: '5' });
      return api.getAdminInquiries(params);
    },
    enabled: Boolean(open && user && query.trim().length >= 2),
  });

  const matchingRoutes = QUICK_ROUTES.filter((r) =>
    r.label.toLowerCase().includes(query.trim().toLowerCase()),
  );

  const navigate = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Global search"
        className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-2.5 text-xs text-[#5A636C] dark:text-[#B5C0CC] hover:border-[#4C8C8A] transition-colors"
      >
        <Search className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden md:inline">Search</span>
        <kbd className="hidden lg:inline rounded border border-[#10243A]/15 dark:border-white/15 px-1.5 py-0.5 font-mono text-[10px]">
          ⌘K
        </kbd>
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 p-4 pt-20 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-[#10243A]/15 dark:border-[#D9C8A7]/20 bg-white dark:bg-[#10243A] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 border-b border-[#10243A]/10 dark:border-white/10 px-4 py-3">
              <Search className="h-4 w-4 text-[#5A636C] dark:text-[#B5C0CC]" aria-hidden="true" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search inquiry reference, customer name, or module..."
                className="flex-1 bg-transparent text-sm text-[#10243A] dark:text-[#F7F4ED] outline-none placeholder:text-[#5A636C]"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded p-1 hover:bg-[#10243A]/5 dark:hover:bg-white/5"
                aria-label="Close search"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-3 space-y-4">
              {searchInquiries.data && searchInquiries.data.items.length > 0 && (
                <div className="space-y-1">
                  <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#5A636C] dark:text-[#B5C0CC]">
                    Matching Inquiries
                  </p>
                  {searchInquiries.data.items.map((inq) => (
                    <button
                      key={inq.id}
                      type="button"
                      onClick={() => navigate('/dashboard/inquiries')}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-xs hover:bg-[#10243A]/5 dark:hover:bg-white/5"
                    >
                      <span>
                        <span className="font-mono font-semibold text-[#4C8C8A] tabular-nums me-2">
                          {inq.referenceNumber}
                        </span>
                        <span className="font-medium text-[#10243A] dark:text-[#F7F4ED]">
                          {inq.customerName}
                        </span>
                      </span>
                      <span className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC]">
                        {inq.status}
                      </span>
                    </button>
                  ))}
                </div>
              )}

              <div className="space-y-1">
                <p className="px-2 text-[11px] font-semibold uppercase tracking-wider text-[#5A636C] dark:text-[#B5C0CC]">
                  Workspace Modules
                </p>
                {matchingRoutes.map((route) => (
                  <button
                    key={route.href}
                    type="button"
                    onClick={() => navigate(route.href)}
                    className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-start text-xs font-medium text-[#10243A] dark:text-[#F7F4ED] hover:bg-[#10243A]/5 dark:hover:bg-white/5"
                  >
                    <span>{route.label}</span>
                    <span className="font-mono text-[10px] text-[#5A636C] dark:text-[#B5C0CC]">
                      {route.href}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
