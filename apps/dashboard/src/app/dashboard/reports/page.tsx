'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DateRangePicker } from '@/components/ui/DateRangePicker';
import { TimelineFeed } from '@/components/ui/TimelineFeed';
import { useDashboardAuth } from '@/lib/auth-context';

export default function ReportsAdminPage() {
  const { api, user } = useDashboardAuth();
  const [range, setRange] = useState({
    from: new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10),
    to: new Date().toISOString().slice(0, 10),
  });

  const { data } = useQuery({
    queryKey: ['dashboard-reports'],
    queryFn: () => api.getDashboardSummary(),
    enabled: Boolean(user),
  });

  const activityQuery = useQuery({
    queryKey: ['admin-activity-logs'],
    queryFn: () => api.getAdminActivityLogs(1, 15),
    enabled: Boolean(user),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Reports & Audit' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Reports & Analytics</h1>
          <DateRangePicker from={range.from} to={range.to} onChange={setRange} />
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5 space-y-1">
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">Total Inquiries</p>
            <p className="text-2xl font-bold tabular-nums">{data?.totalInquiries ?? 0}</p>
          </div>
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5 space-y-1">
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">Confirmed Bookings</p>
            <p className="text-2xl font-bold tabular-nums">{data?.confirmedBookings ?? 0}</p>
          </div>
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5 space-y-1">
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">Conversion Rate</p>
            <p className="text-xl font-bold tabular-nums">
              {data?.conversionRatePercent !== null && data?.conversionRatePercent !== undefined
                ? `${data.conversionRatePercent}%`
                : 'Needs ≥5 inquiries'}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-4">
          <h2 className="text-sm font-bold">Recent Audit Activity</h2>
          <TimelineFeed
            entries={(activityQuery.data?.items ?? []).map((log) => ({
              id: log.id,
              title: `${log.action} · ${log.entityType}`,
              subtitle: log.actorEmail,
              timestamp: log.createdAtUtc,
            }))}
            emptyLabel="No staff audit activity recorded yet."
          />
        </div>
      </div>
    </DashboardShell>
  );
}
