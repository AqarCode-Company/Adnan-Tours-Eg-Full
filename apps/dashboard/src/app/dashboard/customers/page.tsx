'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useDashboardAuth } from '@/lib/auth-context';

export default function CustomersPage() {
  const { api, user } = useDashboardAuth();
  const [search, setSearch] = useState('');
  const { data, isLoading } = useQuery({
    queryKey: ['admin-customers', search],
    queryFn: () => api.getAdminCustomers(search ? new URLSearchParams({ q: search }) : undefined),
    enabled: Boolean(user),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Customers</h1>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customers..."
            className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3.5 py-2 text-sm"
          />
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-6 text-sm text-[#5A636C]">Loading customers...</div>
          ) : !data?.items.length ? (
            <div className="p-10 text-center text-sm text-[#5A636C]">No customer records yet.</div>
          ) : (
            <table className="w-full text-sm text-start">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C]">
                <tr>
                  <th className="px-4 py-3 text-start">Name</th>
                  <th className="px-4 py-3 text-start">Email</th>
                  <th className="px-4 py-3 text-start">Phone</th>
                  <th className="px-4 py-3 text-end">Inquiries</th>
                  <th className="px-4 py-3 text-end">Bookings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {data.items.map((c) => (
                  <tr key={c.id}>
                    <td className="px-4 py-3 font-medium">{c.fullName}</td>
                    <td className="px-4 py-3">{c.email}</td>
                    <td className="px-4 py-3 tabular-nums" dir="ltr">{c.countryCode} {c.phone}</td>
                    <td className="px-4 py-3 text-end tabular-nums">{c.inquiryCount}</td>
                    <td className="px-4 py-3 text-end tabular-nums">{c.bookingCount}</td>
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
