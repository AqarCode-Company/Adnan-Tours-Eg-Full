'use client';

import { useQuery } from '@tanstack/react-query';
import { ServiceCategoryType } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useDashboardAuth } from '@/lib/auth-context';

export default function FlightInquiriesAdminPage() {
  const { api, user } = useDashboardAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-flight-inquiries'],
    queryFn: () => api.getAdminInquiries(new URLSearchParams({ serviceType: ServiceCategoryType.Flight })),
    enabled: Boolean(user),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Flight Inquiries</h1>
        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6">
          {isLoading ? (
            <p className="text-sm text-[#5A636C]">Loading flight requests...</p>
          ) : !data?.items.length ? (
            <p className="text-sm text-[#5A636C] text-center py-6">No flight inquiries received yet.</p>
          ) : (
            <ul className="divide-y divide-[#10243A]/10 dark:divide-white/10 text-sm">
              {data.items.map((item) => (
                <li key={item.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="font-mono text-xs text-[#4C8C8A]">{item.referenceNumber}</p>
                    <p className="font-medium">{item.customerName} — {item.destination ?? 'Flight Request'}</p>
                  </div>
                  <span className="text-xs font-semibold">{item.status}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
