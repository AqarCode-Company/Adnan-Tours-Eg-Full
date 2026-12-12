'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useDashboardAuth } from '@/lib/auth-context';

export default function DashboardOverviewPage() {
  const { api, user } = useDashboardAuth();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['dashboard-summary'],
    queryFn: () => api.getDashboardSummary(),
    enabled: Boolean(user),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-[#10243A] dark:text-[#F7F4ED]">Operations Overview</h1>
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3.5 py-2 text-xs font-medium"
          >
            Refresh
          </button>
        </div>

        {isLoading && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} className="h-24 animate-pulse rounded-xl border border-[#10243A]/10 bg-white dark:bg-[#10243A]" />
            ))}
          </div>
        )}

        {isError && (
          <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-700 dark:text-red-300">
            Unable to load live dashboard metrics from the API.
          </div>
        )}

        {data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Inquiries', value: data.totalInquiries },
                { label: 'New Inquiries', value: data.newInquiries },
                { label: 'In Progress', value: data.inProgressInquiries },
                { label: 'Confirmed Bookings', value: data.confirmedBookings },
                { label: 'Total Customers', value: data.totalCustomers },
                { label: 'Published Hotels', value: data.publishedHotels },
                { label: 'Published Trips', value: data.publishedTrips },
                { label: 'Active Vehicles', value: data.activeCars },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5"
                >
                  <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{kpi.label}</p>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-[#10243A] dark:text-[#F7F4ED]">
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5 space-y-4">
                <h2 className="text-sm font-semibold">Inquiry Volume (14 Days)</h2>
                {data.inquiryTrends.length === 0 ? (
                  <p className="text-xs text-[#5A636C] py-12 text-center">No inquiry events recorded in the selected window.</p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={data.inquiryTrends}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="count" stroke="#4C8C8A" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5 space-y-4">
                <h2 className="text-sm font-semibold">Service Distribution</h2>
                {data.serviceDistribution.length === 0 ? (
                  <p className="text-xs text-[#5A636C] py-12 text-center">Service distribution appears once inquiries arrive.</p>
                ) : (
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={data.serviceDistribution}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="serviceType" tick={{ fontSize: 11 }} />
                        <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="count" fill="#10243A" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
