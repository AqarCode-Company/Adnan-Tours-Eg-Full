'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Bell, Clock } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useDashboardAuth } from '@/lib/auth-context';

export function NotificationPanel() {
  const { api, user } = useDashboardAuth();
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  const { data } = useQuery({
    queryKey: ['dashboard-notifications'],
    queryFn: () => api.getDashboardSummary(),
    enabled: Boolean(user),
    refetchInterval: 60_000,
  });

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const newCount = data?.newInquiries ?? 0;
  const recentItems = data?.recentInquiries.slice(0, 5) ?? [];

  return (
    <div ref={panelRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Notifications"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] text-[#10243A] dark:text-[#F7F4ED] hover:border-[#4C8C8A] transition-colors"
      >
        <Bell className="h-4 w-4" aria-hidden="true" />
        {newCount > 0 && (
          <span className="absolute -top-1 -end-1 inline-flex min-w-[18px] h-[18px] items-center justify-center rounded-full bg-[#4C8C8A] px-1 text-[10px] font-bold text-white tabular-nums">
            {newCount > 99 ? '99+' : newCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute end-0 mt-2 w-80 rounded-xl border border-[#10243A]/10 dark:border-[#D9C8A7]/20 bg-white dark:bg-[#10243A] shadow-xl z-50 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[#10243A]/10 dark:border-white/10">
            <span className="text-xs font-bold text-[#10243A] dark:text-[#F7F4ED]">
              Recent Inquiries ({newCount} new)
            </span>
            <Link
              href="/dashboard/inquiries"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-[#4C8C8A] hover:underline"
            >
              View all
            </Link>
          </div>
          <div className="max-h-72 overflow-y-auto divide-y divide-[#10243A]/10 dark:divide-white/10">
            {recentItems.length === 0 ? (
              <p className="p-4 text-xs text-[#5A636C] dark:text-[#B5C0CC] text-center">
                No pending notifications.
              </p>
            ) : (
              recentItems.map((inq) => (
                <Link
                  key={inq.id}
                  href="/dashboard/inquiries"
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 hover:bg-[#10243A]/5 dark:hover:bg-white/5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#4C8C8A] tabular-nums">
                      {inq.referenceNumber}
                    </span>
                    <span className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC]">
                      {inq.status}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-[#10243A] dark:text-[#F7F4ED] mt-0.5 truncate">
                    {inq.customerName} · {inq.serviceType}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1 text-[10px] text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {new Date(inq.createdAtUtc).toLocaleDateString()}
                  </p>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
