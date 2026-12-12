'use client';

import { useQuery } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useDashboardAuth } from '@/lib/auth-context';

export default function BookingsPage() {
  const { api, user } = useDashboardAuth();
  const { data, isLoading } = useQuery({
    queryKey: ['admin-bookings'],
    queryFn: () => api.getAdminBookings(),
    enabled: Boolean(user),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Bookings' }]} />
        <header>
          <h1 className="text-2xl font-bold">Booking Requests</h1>
          <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">
            Inquiries converted to formal booking requests remain unconfirmed until supplier verification is recorded.
          </p>
        </header>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-6 text-sm text-[#5A636C]">Loading bookings...</div>
          ) : !data?.items.length ? (
            <div className="p-10 text-center text-sm text-[#5A636C]">No booking requests yet.</div>
          ) : (
            <table className="w-full text-sm text-start">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C]">
                <tr>
                  <th className="px-4 py-3 text-start">Reference</th>
                  <th className="px-4 py-3 text-start">Customer</th>
                  <th className="px-4 py-3 text-start">Service</th>
                  <th className="px-4 py-3 text-start">Status</th>
                  <th className="px-4 py-3 text-start">Supplier Confirmed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {data.items.map((b) => (
                  <tr key={b.id}>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums">{b.referenceNumber}</td>
                    <td className="px-4 py-3">{b.customerName}</td>
                    <td className="px-4 py-3">{b.serviceType}</td>
                    <td className="px-4 py-3"><StatusBadge status={b.status} /></td>
                    <td className="px-4 py-3">{b.supplierConfirmed ? 'Verified' : 'Pending'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
