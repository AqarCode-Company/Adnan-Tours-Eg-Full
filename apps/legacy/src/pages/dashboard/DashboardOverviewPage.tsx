import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  Building2,
  CalendarCheck,
  Car,
  Compass,
  Inbox,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { AppLink } from '../../lib/router';
import type { DashboardSummary } from '../../lib/types';
import { StatusBadge } from '../../components/InquiryWidgets';
import {
  EASE_LUXURY,
  InteractiveCard,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../../components/MotionPrimitives';

export function DashboardOverviewPage() {
  const { locale, apiFetch } = useApp();
  const isAr = locale === 'ar';
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    apiFetch<DashboardSummary>('/admin/dashboard/summary')
      .then(setSummary)
      .catch((err) => setError(err.message));
  }, [apiFetch]);

  if (error) {
    return (
      <div className="rounded-2xl border border-red-500/40 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-700 dark:text-red-200">
        {error}
      </div>
    );
  }

  if (!summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
          <div key={n} className="h-28 rounded-2xl bg-white/70 dark:bg-[#10243a]/70 animate-pulse border border-[#10243a]/10" />
        ))}
      </div>
    );
  }

  const cards = [
    { labelAr: 'إجمالي الاستفسارات', labelEn: 'Total Inquiries', value: summary.totalInquiries, icon: Inbox },
    { labelAr: 'استفسارات جديدة', labelEn: 'New Inquiries', value: summary.newInquiries, icon: TrendingUp },
    { labelAr: 'قيد المتابعة والتسعير', labelEn: 'Active Pipeline', value: summary.inProgressInquiries, icon: Activity },
    { labelAr: 'الحجوزات المؤكدة', labelEn: 'Confirmed Bookings', value: summary.confirmedBookings, icon: CalendarCheck },
    { labelAr: 'العملاء المسجلون', labelEn: 'Customers', value: summary.totalCustomers, icon: Users },
    { labelAr: 'فنادق منشورة', labelEn: 'Published Hotels', value: summary.publishedHotels, icon: Building2 },
    { labelAr: 'رحلات منشورة', labelEn: 'Published Trips', value: summary.publishedTrips, icon: Compass },
    { labelAr: 'سيارات مفعلة', labelEn: 'Active Vehicles', value: summary.activeCars, icon: Car },
  ];

  const maxTrend = Math.max(1, ...summary.inquiryTrends.map((t) => t.count));

  return (
    <div className="space-y-6">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
            {isAr ? 'لوحة العمليات والمتابعة' : 'Operations Overview'}
          </h1>
          <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1">
            {isAr
              ? 'ملخص مباشر من قاعدة البيانات للطلبات والحجوزات والكتالوج المنشور.'
              : 'Real-time operational metrics directly from the live database.'}
          </p>
        </div>

        <div className="adnan-card px-4 py-2.5 text-xs">
          <span className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'معدل التحويل: ' : 'Conversion Rate: '}</span>
          <strong className="tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
            {summary.conversionRatePercent !== null
              ? `${summary.conversionRatePercent}%`
              : isAr
                ? 'يُحسب عند 5+ طلبات'
                : 'Available at 5+ inquiries'}
          </strong>
        </div>
      </RevealSection>

      {/* KPI Cards */}
      <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <StaggerItem key={idx}>
              <InteractiveCard className="adnan-card p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[#5a636c] dark:text-[#b5c0cc]">
                    {isAr ? c.labelAr : c.labelEn}
                  </div>
                  <div className="text-2xl font-bold tabular-nums text-[#10243a] dark:text-[#f7f4ed] mt-1">
                    {c.value}
                  </div>
                </div>
                <div className="w-11 h-11 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/10 dark:border-[#d9c8a7]/20 flex items-center justify-center text-[#4c8c8a]">
                  <Icon className="w-5 h-5" />
                </div>
              </InteractiveCard>
            </StaggerItem>
          );
        })}
      </StaggerGrid>

      {/* Analytics Row */}
      <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 adnan-card p-5 sm:p-6">
          <h2 className="text-sm font-bold mb-4">{isAr ? 'حجم الطلبات اليومية' : 'Inquiry Volume Trend'}</h2>
          {summary.inquiryTrends.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-xs text-[#5a636c] dark:text-[#b5c0cc]">
              {isAr ? 'لا توجد طلبات مسجلة بعد لعرض الرسم البياني.' : 'No inquiry activity recorded yet.'}
            </div>
          ) : (
            <div className="h-44 flex items-end gap-2.5 pt-4">
              {summary.inquiryTrends.map((t, idx) => {
                const hPct = Math.max(12, Math.round((t.count / maxTrend) * 100));
                return (
                  <div key={t.date} className="flex-1 flex flex-col items-center gap-1.5 min-w-0 h-full justify-end">
                    <span className="text-[11px] font-bold tabular-nums">{t.count}</span>
                    <motion.div
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: idx * 0.04, ease: EASE_LUXURY }}
                      className="w-full rounded-t-lg bg-[#4c8c8a] origin-bottom"
                      style={{ height: `${hPct}%` }}
                    />
                    <span className="text-[10px] text-[#5a636c] dark:text-[#b5c0cc] truncate max-w-full tabular-nums">
                      {t.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 adnan-card p-5 sm:p-6">
          <h2 className="text-sm font-bold mb-4">{isAr ? 'توزيع الطلبات حسب الخدمة' : 'Inquiries by Service'}</h2>
          {summary.serviceDistribution.length === 0 ? (
            <div className="h-44 flex items-center justify-center text-xs text-[#5a636c] dark:text-[#b5c0cc]">
              {isAr ? 'لا توجد بيانات بعد.' : 'No service breakdown yet.'}
            </div>
          ) : (
            <div className="space-y-3.5">
              {summary.serviceDistribution.map((s, idx) => {
                const pct = Math.round((s.count / Math.max(1, summary.totalInquiries)) * 100);
                return (
                  <div key={s.serviceType}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold">{s.serviceType}</span>
                      <span className="tabular-nums text-[#5a636c] dark:text-[#b5c0cc]">
                        {s.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#f7f4ed] dark:bg-[#0b1827] overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.55, delay: idx * 0.06, ease: EASE_LUXURY }}
                        className="h-full rounded-full bg-[#10243a] dark:bg-[#d9c8a7] origin-left rtl:origin-right"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </RevealSection>

      {/* Recent Inquiries & Recent Audit Log */}
      <RevealSection className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 adnan-card p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold">{isAr ? 'أحدث الاستفسارات' : 'Recent Inquiries'}</h2>
            <AppLink to="/dashboard/inquiries" className="text-xs font-bold text-[#4c8c8a] hover:underline">
              {isAr ? 'إدارة جميع الطلبات' : 'Manage all'}
            </AppLink>
          </div>
          {summary.recentInquiries.length === 0 ? (
            <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] py-6 text-center">
              {isAr ? 'لا توجد استفسارات واردة حتى الآن.' : 'No inquiries submitted yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
                    <th className="py-2 text-start">{isAr ? 'المرجع' : 'Ref'}</th>
                    <th className="py-2 text-start">{isAr ? 'العميل' : 'Customer'}</th>
                    <th className="py-2 text-start">{isAr ? 'الخدمة' : 'Service'}</th>
                    <th className="py-2 text-start">{isAr ? 'الحالة' : 'Status'}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
                  {summary.recentInquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td className="py-2.5 font-bold tabular-nums">{inq.referenceNumber}</td>
                      <td className="py-2.5">{inq.customerName}</td>
                      <td className="py-2.5">{inq.serviceType}</td>
                      <td className="py-2.5">
                        <StatusBadge status={inq.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 adnan-card p-5 sm:p-6">
          <h2 className="text-sm font-bold mb-4">{isAr ? 'أحدث إجراءات الفريق' : 'Recent Audit Activity'}</h2>
          {summary.recentActivity.length === 0 ? (
            <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] py-6 text-center">
              {isAr ? 'لا توجد إجراءات مسجلة.' : 'No logged staff actions yet.'}
            </p>
          ) : (
            <div className="space-y-3">
              {summary.recentActivity.map((a) => (
                <div key={a.id} className="text-xs border-b border-[#10243a]/10 dark:border-[#d9c8a7]/10 pb-2.5 last:border-b-0 last:pb-0">
                  <div className="font-semibold text-[#10243a] dark:text-[#d9c8a7]">{a.action}</div>
                  <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc] mt-0.5">
                    {a.actorEmail} · {a.entityType} · {new Date(a.occurredAtUtc).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </RevealSection>
    </div>
  );
}
