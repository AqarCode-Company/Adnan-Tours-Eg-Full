import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CalendarPlus, Download, Search, X } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { useRouter } from '../../lib/router';
import type { BookingItem, CustomerItem, InquiryDetail, InquiryListItem } from '../../lib/types';
import { StatusBadge } from '../../components/InquiryWidgets';
import { RevealSection, SPRING_SNAPPY } from '../../components/MotionPrimitives';
import { SelectField } from '../../components/FormControls';

const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'InProgress',
  'WaitingForCustomer',
  'Quoted',
  'Confirmed',
  'Cancelled',
  'Closed',
];

export function AdminInquiriesPage({ forceServiceType }: { forceServiceType?: string }) {
  const { locale, apiFetch, accessToken, hasPermission, pushToast } = useApp();
  const { searchParams } = useRouter();
  const isAr = locale === 'ar';

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState(forceServiceType ?? '');
  const [items, setItems] = useState<InquiryListItem[]>([]);
  const [staffOptions, setStaffOptions] = useState<Array<{ id: string; fullName: string; role: string }>>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detail, setDetail] = useState<InquiryDetail | null>(null);

  const [nextStatus, setNextStatus] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [assignStaffId, setAssignStaffId] = useState('');
  const [bookingAmount, setBookingAmount] = useState('');

  const loadList = useCallback(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (statusFilter) params.set('status', statusFilter);
    const effService = forceServiceType || serviceFilter;
    if (effService) params.set('serviceType', effService);

    apiFetch<{ items: InquiryListItem[] }>(`/admin/inquiries?${params.toString()}`)
      .then((res) => setItems(res.items ?? []))
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, forceServiceType, pushToast, q, serviceFilter, statusFilter]);

  useEffect(() => {
    loadList();
  }, [loadList]);

  useEffect(() => {
    apiFetch<Array<{ id: string; fullName: string; role: string }>>('/admin/staff-options')
      .then(setStaffOptions)
      .catch(() => {});
  }, [apiFetch]);

  const loadDetail = useCallback(
    (id: string) => {
      setSelectedId(id);
      apiFetch<InquiryDetail>(`/admin/inquiries/${id}`)
        .then((d) => {
          setDetail(d);
          setNextStatus(d.status);
          setAssignStaffId(d.assignedUserId ?? '');
        })
        .catch((err) => pushToast('error', err.message));
    },
    [apiFetch, pushToast],
  );

  async function handleExportCsv() {
    if (!accessToken) return;
    const res = await fetch('/api/v1/admin/inquiries/export', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) {
      pushToast('error', isAr ? 'تعذر تصدير الملف.' : 'Export failed.');
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'adnan-tours-inquiries.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function handleStatusUpdate() {
    if (!detail || !nextStatus) return;
    try {
      await apiFetch(`/admin/inquiries/${detail.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      });
      pushToast('success', isAr ? 'تم تحديث حالة الاستفسار' : 'Inquiry status updated');
      loadDetail(detail.id);
      loadList();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!detail || !noteContent.trim()) return;
    try {
      await apiFetch(`/admin/inquiries/${detail.id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ content: noteContent.trim(), channel: 'Dashboard' }),
      });
      setNoteContent('');
      pushToast('success', isAr ? 'تمت إضافة الملاحظة' : 'Internal note added');
      loadDetail(detail.id);
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function handleAssign() {
    if (!detail || !assignStaffId) return;
    try {
      await apiFetch(`/admin/inquiries/${detail.id}/assign`, {
        method: 'POST',
        body: JSON.stringify({ assignedUserId: assignStaffId }),
      });
      pushToast('success', isAr ? 'تم إسناد الطلب للموظف' : 'Inquiry assigned');
      loadDetail(detail.id);
      loadList();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function handleCreateBooking() {
    if (!detail) return;
    try {
      const res = await apiFetch<{ referenceNumber: string }>('/admin/bookings', {
        method: 'POST',
        body: JSON.stringify({
          inquiryId: detail.id,
          quotedAmount: bookingAmount ? Number(bookingAmount) : null,
          currencyCode: 'EGP',
        }),
      });
      setBookingAmount('');
      pushToast('success', `${isAr ? 'تم إنشاء طلب حجز' : 'Booking Request Created'} · ${res.referenceNumber}`);
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-5">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
            {forceServiceType === 'Flight'
              ? isAr
                ? 'مكتب طلبات الطيران'
                : 'Flight Inquiry Desk'
              : isAr
                ? 'إدارة الاستفسارات والطلبات'
                : 'Inquiries Pipeline'}
          </h1>
        </div>
        {hasPermission('inquiries.export') && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border border-[#10243a]/20 dark:border-[#d9c8a7]/25 bg-white dark:bg-[#10243a] hover:border-[#4c8c8a] transition-colors"
          >
            <Download className="w-4 h-4 text-[#4c8c8a]" />
            <span>{isAr ? 'تصدير CSV' : 'Export CSV'}</span>
          </motion.button>
        )}
      </RevealSection>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute top-3 start-3.5 text-[#5a636c]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isAr ? 'ابحث برقم المرجع أو اسم العميل أو البريد...' : 'Search reference, name, email...'}
            className="w-full ps-10 pe-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:outline-none focus:border-[#4c8c8a]"
          />
        </div>
        <SelectField
          value={statusFilter}
          onChange={setStatusFilter}
          className="min-w-[160px]"
          triggerClassName="!bg-white dark:!bg-[#10243a]"
          options={[
            { value: '', label: isAr ? 'كل الحالات' : 'All Statuses' },
            ...INQUIRY_STATUSES.map((s) => ({ value: s, label: s })),
          ]}
        />
        {!forceServiceType && (
          <SelectField
            value={serviceFilter}
            onChange={setServiceFilter}
            className="min-w-[165px]"
            triggerClassName="!bg-white dark:!bg-[#10243a]"
            options={[
              { value: '', label: isAr ? 'كل الخدمات' : 'All Services' },
              { value: 'Hotel', label: 'Hotel' },
              { value: 'Trip', label: 'Trip' },
              { value: 'Car', label: 'Car' },
              { value: 'Flight', label: 'Flight' },
              { value: 'CustomPackage', label: 'CustomPackage' },
              { value: 'General', label: 'General' },
            ]}
          />
        )}
      </div>

      {/* Table + Drawer Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${selectedId ? 'lg:col-span-7' : 'lg:col-span-12'} adnan-card overflow-x-auto`}>
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
                <th className="p-3.5 text-start">{isAr ? 'المرجع' : 'Reference'}</th>
                <th className="p-3.5 text-start">{isAr ? 'العميل' : 'Customer'}</th>
                <th className="p-3.5 text-start">{isAr ? 'الخدمة / الوجهة' : 'Service / Destination'}</th>
                <th className="p-3.5 text-start">{isAr ? 'المسؤول' : 'Assigned'}</th>
                <th className="p-3.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-[#5a636c] dark:text-[#b5c0cc]">
                    {isAr ? 'لا توجد استفسارات مطابقة.' : 'No inquiries found.'}
                  </td>
                </tr>
              ) : (
                items.map((inq) => (
                  <tr
                    key={inq.id}
                    onClick={() => loadDetail(inq.id)}
                    className={`cursor-pointer transition-colors hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827] ${
                      selectedId === inq.id ? 'bg-[#f7f4ed] dark:bg-[#0b1827]' : ''
                    }`}
                  >
                    <td className="p-3.5 font-bold tabular-nums">{inq.referenceNumber}</td>
                    <td className="p-3.5">
                      <div className="font-semibold">{inq.customerName}</div>
                      <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc]" dir="ltr">
                        {inq.phone}
                      </div>
                    </td>
                    <td className="p-3.5">
                      <span className="font-semibold">{inq.serviceType}</span>
                      {inq.destination && (
                        <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc]">{inq.destination}</div>
                      )}
                    </td>
                    <td className="p-3.5 text-[#5a636c] dark:text-[#b5c0cc]">{inq.assignedUserName || '—'}</td>
                    <td className="p-3.5">
                      <StatusBadge status={inq.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Drawer */}
        <AnimatePresence mode="wait">
          {selectedId && detail && (
            <motion.div
              key={detail.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={SPRING_SNAPPY}
              className="lg:col-span-5 adnan-card p-5 sm:p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-2 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 pb-3">
                <div>
                  <div className="text-xs font-bold tabular-nums text-[#4c8c8a]">{detail.referenceNumber}</div>
                  <h2 className="text-lg font-bold mt-0.5">{detail.customerName}</h2>
                  <div className="text-xs text-[#5a636c] dark:text-[#b5c0cc]" dir="ltr">
                    {detail.phone} · {detail.email}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedId(null);
                    setDetail(null);
                  }}
                  className="p-1.5 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] p-4">
                <div>
                  <span className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الخدمة:' : 'Service:'}</span>{' '}
                  <strong>{detail.serviceType}</strong>
                </div>
                <div>
                  <span className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الوجهة:' : 'Destination:'}</span>{' '}
                  <strong>{detail.destination || '—'}</strong>
                </div>
                <div>
                  <span className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الوصول:' : 'Start:'}</span>{' '}
                  <strong>{detail.checkInDateUtc || '—'}</strong>
                </div>
                <div>
                  <span className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'المغادرة:' : 'End:'}</span>{' '}
                  <strong>{detail.checkOutDateUtc || '—'}</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الأفراد:' : 'Party:'}</span>{' '}
                  <strong>
                    {detail.adults}A / {detail.children}C / {detail.infants}I
                  </strong>
                </div>
                {detail.flightDetails && (
                  <div className="col-span-2 pt-2 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15">
                    <strong>Flight Details:</strong> {String(detail.flightDetails.origin)} →{' '}
                    {String(detail.flightDetails.destination)} ({String(detail.flightDetails.tripType)} ·{' '}
                    {String(detail.flightDetails.cabinClass)})
                  </div>
                )}
                {detail.message && (
                  <div className="col-span-2 pt-2 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 whitespace-pre-line">
                    {detail.message}
                  </div>
                )}
              </div>

              {/* Status Update */}
              {hasPermission('inquiries.update') && (
                <div className="flex gap-2 items-center">
                  <SelectField
                    value={nextStatus}
                    onChange={setNextStatus}
                    className="flex-1"
                    triggerClassName="!py-2 !text-xs"
                    options={INQUIRY_STATUSES.map((s) => ({ value: s, label: s }))}
                  />
                  <button
                    type="button"
                    onClick={handleStatusUpdate}
                    className="px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold hover:opacity-95 shrink-0"
                  >
                    {isAr ? 'تحديث الحالة' : 'Save Status'}
                  </button>
                </div>
              )}

              {/* Assign Staff */}
              {hasPermission('inquiries.assign') && staffOptions.length > 0 && (
                <div className="flex gap-2 items-center">
                  <SelectField
                    value={assignStaffId}
                    onChange={setAssignStaffId}
                    className="flex-1"
                    triggerClassName="!py-2 !text-xs"
                    options={[
                      { value: '', label: isAr ? 'اختر موظفاً للمتابعة...' : 'Assign coordinator...' },
                      ...staffOptions.map((st) => ({
                        value: st.id,
                        label: `${st.fullName} (${st.role})`,
                      })),
                    ]}
                  />
                  <button
                    type="button"
                    onClick={handleAssign}
                    className="px-4 py-2 rounded-xl border border-[#4c8c8a] text-xs font-bold hover:bg-[#4c8c8a]/10 shrink-0"
                  >
                    {isAr ? 'إسناد' : 'Assign'}
                  </button>
                </div>
              )}

              {/* Convert to Booking Request */}
              {hasPermission('bookings.update') && (
                <div className="flex gap-2 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15">
                  <input
                    type="number"
                    value={bookingAmount}
                    onChange={(e) => setBookingAmount(e.target.value)}
                    placeholder={isAr ? 'المبلغ المقتبس (EGP)' : 'Quoted amount (EGP)'}
                    className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
                  />
                  <button
                    type="button"
                    onClick={handleCreateBooking}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#4c8c8a] text-white text-xs font-bold hover:opacity-95"
                  >
                    <CalendarPlus className="w-3.5 h-3.5" />
                    <span>{isAr ? 'تحويل لطلب حجز' : 'Convert to Booking'}</span>
                  </button>
                </div>
              )}

              {/* Internal Notes */}
              <form onSubmit={handleAddNote} className="space-y-2.5 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15">
                <div className="text-xs font-bold">{isAr ? 'ملاحظات الفريق الداخلية' : 'Internal Notes'}</div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    placeholder={isAr ? 'أضف ملاحظة متابعة...' : 'Add follow-up note...'}
                    className="flex-1 px-3 py-2 rounded-xl text-xs bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
                  >
                    {isAr ? 'إضافة' : 'Add'}
                  </button>
                </div>
                <div className="space-y-2 max-h-36 overflow-y-auto">
                  {detail.notes.map((n) => (
                    <div key={n.id} className="rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] p-3 text-xs">
                      <div className="font-semibold">{n.authorName}</div>
                      <div className="text-[#5a636c] dark:text-[#b5c0cc] mt-0.5">{n.content}</div>
                    </div>
                  ))}
                </div>
              </form>

              {/* Status Timeline */}
              <div className="pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15">
                <div className="text-xs font-bold mb-2">{isAr ? 'سجل الحالات' : 'Status History'}</div>
                <div className="space-y-1.5 text-[11px] text-[#5a636c] dark:text-[#b5c0cc]">
                  {detail.statusHistory.map((h) => (
                    <div key={h.id}>
                      {h.fromStatus} → <strong className="text-[#10243a] dark:text-[#d9c8a7]">{h.toStatus}</strong> (
                      {h.changedByName}) · {new Date(h.changedAtUtc).toLocaleString()}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export function AdminBookingsPage() {
  const { locale, apiFetch, hasPermission, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<BookingItem[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [statusVal, setStatusVal] = useState('Pending');
  const [supplierConfirmed, setSupplierConfirmed] = useState(false);
  const [supplierRef, setSupplierRef] = useState('');
  const [quotedAmount, setQuotedAmount] = useState('');

  const loadBookings = useCallback(() => {
    apiFetch<{ items: BookingItem[] }>('/admin/bookings')
      .then((res) => setItems(res.items ?? []))
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  async function saveBooking(id: string) {
    try {
      await apiFetch(`/admin/bookings/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          status: statusVal,
          supplierConfirmed,
          supplierReference: supplierRef,
          quotedAmount: quotedAmount || undefined,
        }),
      });
      pushToast('success', isAr ? 'تم تحديث الحجز' : 'Booking updated');
      setEditingId(null);
      loadBookings();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-5">
      <RevealSection>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إدارة طلبات الحجز' : 'Bookings & Supplier Confirmations'}
        </h1>
        <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1">
          {isAr
            ? 'تظل طلبات الحجز قيد الانتظار حتى تسجيل مرجع وتأكيد المورد الفعلي.'
            : 'Booking requests remain Pending until supplier availability and reference are verified.'}
        </p>
      </RevealSection>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
              <th className="p-3.5 text-start">{isAr ? 'مرجع الحجز' : 'Booking Ref'}</th>
              <th className="p-3.5 text-start">{isAr ? 'العميل' : 'Customer'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الخدمة' : 'Service'}</th>
              <th className="p-3.5 text-start">{isAr ? 'القيمة' : 'Quoted'}</th>
              <th className="p-3.5 text-start">{isAr ? 'مرجع المورد' : 'Supplier Ref'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
              <th className="p-3.5 text-end">{isAr ? 'إجراء' : 'Action'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'لا توجد حجوزات مسجلة بعد.' : 'No bookings created yet.'}
                </td>
              </tr>
            ) : (
              items.map((b) => (
                <tr key={b.id}>
                  <td className="p-3.5 font-bold tabular-nums">{b.referenceNumber}</td>
                  <td className="p-3.5">{b.customerName}</td>
                  <td className="p-3.5">{b.serviceType}</td>
                  <td className="p-3.5 tabular-nums">
                    {b.quotedAmount ? `${b.quotedAmount.toLocaleString()} ${b.currencyCode ?? 'EGP'}` : '—'}
                  </td>
                  <td className="p-3.5 tabular-nums">{b.supplierReference || '—'}</td>
                  <td className="p-3.5">
                    <StatusBadge status={b.status} />
                  </td>
                  <td className="p-3.5 text-end">
                    {hasPermission('bookings.update') && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(b.id);
                          setStatusVal(b.status);
                          setSupplierConfirmed(b.supplierConfirmed);
                          setSupplierRef(b.supplierReference ?? '');
                          setQuotedAmount(b.quotedAmount ? String(b.quotedAmount) : '');
                        }}
                        className="text-[#4c8c8a] font-bold hover:underline"
                      >
                        {isAr ? 'تحديث' : 'Update'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {editingId && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={SPRING_SNAPPY}
            className="rounded-2xl border border-[#4c8c8a] bg-white dark:bg-[#10243a] shadow-lg p-5 sm:p-6 space-y-4 max-w-2xl"
          >
            <h3 className="text-sm font-bold">{isAr ? 'تحديث تأكيد المورد وحالة الحجز' : 'Update Booking Verification'}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <SelectField
                value={statusVal}
                onChange={setStatusVal}
                triggerClassName="!text-xs"
                options={[
                  { value: 'Pending', label: 'Pending' },
                  { value: 'Confirmed', label: 'Confirmed' },
                  { value: 'Cancelled', label: 'Cancelled' },
                ]}
              />
              <input
                type="text"
                value={supplierRef}
                onChange={(e) => setSupplierRef(e.target.value)}
                placeholder={isAr ? 'رقم تأكيد المورد' : 'Supplier confirmation ref'}
                className="px-3 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15"
              />
              <input
                type="number"
                value={quotedAmount}
                onChange={(e) => setQuotedAmount(e.target.value)}
                placeholder={isAr ? 'القيمة النهائية (EGP)' : 'Quoted amount'}
                className="px-3 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15"
              />
            </div>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={supplierConfirmed}
                onChange={(e) => setSupplierConfirmed(e.target.checked)}
                className="accent-[#4c8c8a]"
              />
              <span>{isAr ? 'تم التحقق وتأكيد التوافر كتابياً من المورد' : 'Verified supplier confirmation recorded'}</span>
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => saveBooking(editingId)}
                className="px-5 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
              >
                {isAr ? 'حفظ التحديث' : 'Save Update'}
              </button>
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 rounded-xl text-xs text-[#5a636c] hover:bg-black/5"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AdminCustomersPage() {
  const { locale, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [q, setQ] = useState('');
  const [items, setItems] = useState<CustomerItem[]>([]);

  useEffect(() => {
    const params = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
    apiFetch<{ items: CustomerItem[] }>(`/admin/customers${params}`)
      .then((res) => setItems(res.items ?? []))
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast, q]);

  return (
    <div className="space-y-5">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'سجل العملاء' : 'Customers Directory'}
        </h1>
        <div className="relative">
          <Search className="w-4 h-4 absolute top-3 start-3.5 text-[#5a636c]" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isAr ? 'بحث بالاسم أو الهاتف...' : 'Search customer...'}
            className="ps-10 pe-3.5 py-2.5 rounded-xl text-sm bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:outline-none focus:border-[#4c8c8a]"
          />
        </div>
      </RevealSection>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
              <th className="p-3.5 text-start">{isAr ? 'الاسم الكامل' : 'Full Name'}</th>
              <th className="p-3.5 text-start">{isAr ? 'البريد الإلكتروني' : 'Email'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الهاتف' : 'Phone'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الاستفسارات' : 'Inquiries'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الحجوزات' : 'Bookings'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'لا يوجد عملاء مسجلون بعد.' : 'No customers recorded yet.'}
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5 font-semibold">{c.fullName}</td>
                  <td className="p-3.5" dir="ltr">
                    {c.email}
                  </td>
                  <td className="p-3.5 tabular-nums" dir="ltr">
                    {c.phone}
                  </td>
                  <td className="p-3.5 tabular-nums font-bold">{c.inquiryCount}</td>
                  <td className="p-3.5 tabular-nums font-bold">{c.bookingCount}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
