'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { InquiryStatus, ServiceCategoryType, type AdminInquirySummaryDto } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { DataPagination } from '@/components/ui/DataPagination';
import { TimelineFeed } from '@/components/ui/TimelineFeed';
import { useDashboardToast } from '@/components/ui/ToastProvider';
import { useDashboardAuth } from '@/lib/auth-context';
import { parseStringEnum } from '@/lib/enum';

const columnHelper = createColumnHelper<AdminInquirySummaryDto>();

export default function InquiriesManagementPage() {
  const { api, user, hasPermission } = useDashboardAuth();
  const { pushToast } = useDashboardToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [serviceFilter, setServiceFilter] = useState<string>('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-inquiries', page, search, statusFilter, serviceFilter],
    queryFn: () => {
      const params = new URLSearchParams({ page: String(page), pageSize: '25' });
      if (search.trim()) params.set('q', search.trim());
      if (statusFilter) params.set('status', statusFilter);
      if (serviceFilter) params.set('serviceType', serviceFilter);
      return api.getAdminInquiries(params);
    },
    enabled: Boolean(user),
  });

  const detailQuery = useQuery({
    queryKey: ['admin-inquiry-detail', selectedId],
    queryFn: () => {
      if (!selectedId) throw new Error('An inquiry must be selected before loading its details.');
      return api.getAdminInquiryDetail(selectedId);
    },
    enabled: Boolean(selectedId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: InquiryStatus }) =>
      api.updateInquiryStatus(id, status),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin-inquiries'] }),
        queryClient.invalidateQueries({ queryKey: ['admin-inquiry-detail', selectedId] }),
      ]);
      pushToast('Inquiry status updated.', 'success');
    },
  });

  const noteMutation = useMutation({
    mutationFn: ({ id, content }: { id: string; content: string }) =>
      api.addInquiryNote(id, content, 'Dashboard'),
    onSuccess: async () => {
      setNoteInput('');
      await queryClient.invalidateQueries({ queryKey: ['admin-inquiry-detail', selectedId] });
      pushToast('Internal note added.', 'success');
    },
  });

  const exportCsv = () => {
    if (!data?.items.length) return;
    const headers = ['Reference', 'Customer', 'Email', 'Phone', 'Service', 'Status', 'CreatedAt'];
    const rows = data.items.map((r) => [
      r.referenceNumber,
      r.customerName,
      r.email,
      r.phone,
      r.serviceType,
      r.status,
      r.createdAtUtc,
    ]);
    const csv = [headers, ...rows].map((row) => row.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `adnan-inquiries-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    columnHelper.accessor('referenceNumber', {
      header: 'Reference',
      cell: (info) => <span className="font-mono text-xs font-semibold tabular-nums">{info.getValue()}</span>,
    }),
    columnHelper.accessor('customerName', { header: 'Customer' }),
    columnHelper.accessor('serviceType', { header: 'Service' }),
    columnHelper.accessor('status', {
      header: 'Status',
      cell: (info) => <StatusBadge status={info.getValue()} />,
    }),
    columnHelper.accessor('createdAtUtc', {
      header: 'Created',
      cell: (info) => <span className="text-xs tabular-nums">{new Date(info.getValue()).toLocaleDateString()}</span>,
    }),
  ];

  const table = useReactTable({
    data: data?.items ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Inquiries' }]} />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Inquiry Management</h1>
          {hasPermission('inquiries.export') && (
            <button
              type="button"
              onClick={exportCsv}
              disabled={!data?.items.length}
              className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-4 py-2 text-xs font-semibold disabled:opacity-40"
            >
              Export CSV
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search reference, customer, or email..."
            className="flex-1 min-w-[220px] rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3.5 py-2 text-sm"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            {Object.values(InquiryStatus).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={serviceFilter}
            onChange={(e) => setServiceFilter(e.target.value)}
            className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3 py-2 text-sm"
          >
            <option value="">All Services</option>
            {Object.values(ServiceCategoryType).map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-sm text-[#5A636C]">Loading inquiries...</div>
          ) : !data?.items.length ? (
            <div className="p-10 text-center text-sm text-[#5A636C]">
              No inquiries match the current filters.
            </div>
          ) : (
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C]">
                {table.getHeaderGroups().map((hg) => (
                  <tr key={hg.id}>
                    {hg.headers.map((header) => (
                      <th key={header.id} className="px-4 py-3 text-start font-semibold">
                        {flexRender(header.column.columnDef.header, header.getContext())}
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => setSelectedId(row.original.id)}
                    className="cursor-pointer hover:bg-[#10243A]/5 dark:hover:bg-white/5"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {data && (
          <DataPagination
            page={data.page}
            totalPages={data.totalPages}
            totalCount={data.totalCount}
            onPageChange={setPage}
          />
        )}

        {detailQuery.data && (
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-[#4C8C8A] tabular-nums">{detailQuery.data.referenceNumber}</p>
                <h2 className="text-lg font-bold">{detailQuery.data.customerName}</h2>
                <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{detailQuery.data.email} · {detailQuery.data.phone}</p>
              </div>
              {hasPermission('inquiries.update') && (
                <select
                  value={detailQuery.data.status}
                  onChange={(e) =>
                    statusMutation.mutate({ id: detailQuery.data.id, status: parseStringEnum(InquiryStatus, e.target.value) ?? InquiryStatus.New })
                  }
                  className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#0B1827] px-3 py-2 text-sm"
                >
                  {Object.values(InquiryStatus).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              )}
            </div>

            {detailQuery.data.message && (
              <p className="text-sm rounded-lg bg-[#F7F4ED] dark:bg-[#0B1827] p-3">{detailQuery.data.message}</p>
            )}

            {hasPermission('inquiries.update') && (
              <div className="flex gap-2">
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add internal note..."
                  className="flex-1 rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3 py-2 text-sm"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (noteInput.trim()) noteMutation.mutate({ id: detailQuery.data.id, content: noteInput });
                  }}
                  className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
                >
                  Save Note
                </button>
              </div>
            )}

            <div className="grid gap-6 md:grid-cols-2 border-t border-[#10243A]/10 dark:border-white/10 pt-4">
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A636C] dark:text-[#B5C0CC]">Staff Notes</h3>
                <TimelineFeed
                  entries={detailQuery.data.notes.map((n) => ({
                    id: n.id,
                    title: `${n.authorName} · ${n.channel ?? 'Internal'}`,
                    subtitle: n.content,
                    timestamp: n.createdAtUtc,
                  }))}
                  emptyLabel="No internal notes added yet."
                />
              </div>
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5A636C] dark:text-[#B5C0CC]">Status Timeline</h3>
                <TimelineFeed
                  entries={detailQuery.data.statusHistory.map((h) => ({
                    id: h.id,
                    title: `${h.fromStatus} → ${h.toStatus} (${h.changedByName})`,
                    subtitle: h.reason ?? undefined,
                    timestamp: h.changedAtUtc,
                  }))}
                  emptyLabel="No status transitions recorded."
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
