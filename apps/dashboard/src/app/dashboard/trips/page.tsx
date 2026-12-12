'use client';

import { useState, type SyntheticEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PublicationStatus, type TripDto } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDashboardToast } from '@/components/ui/ToastProvider';
import { useDashboardAuth } from '@/lib/auth-context';

export default function TripsAdminPage() {
  const { api, user, hasPermission } = useDashboardAuth();
  const { pushToast } = useDashboardToast();
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TripDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<TripDto | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [shortDescriptionEn, setShortDescriptionEn] = useState('');
  const [shortDescriptionAr, setShortDescriptionAr] = useState('');
  const [departureLocationEn, setDepartureLocationEn] = useState('Cairo');
  const [departureLocationAr, setDepartureLocationAr] = useState('القاهرة');
  const [durationDays, setDurationDays] = useState(1);
  const [price, setPrice] = useState('');
  const [currencyCode, setCurrencyCode] = useState('EGP');
  const [status, setStatus] = useState<PublicationStatus>(PublicationStatus.Draft);

  const { data: trips = [], isLoading } = useQuery({
    queryKey: ['admin-trips'],
    queryFn: () => api.listAdminTrips(),
    enabled: Boolean(user),
  });

  const openCreate = () => {
    setEditing(null);
    setNameEn('');
    setNameAr('');
    setShortDescriptionEn('');
    setShortDescriptionAr('');
    setDepartureLocationEn('Cairo');
    setDepartureLocationAr('القاهرة');
    setDurationDays(1);
    setPrice('');
    setCurrencyCode('EGP');
    setStatus(PublicationStatus.Draft);
    setModalOpen(true);
  };

  const openEdit = (t: TripDto) => {
    setEditing(t);
    setNameEn(t.nameEn);
    setNameAr(t.nameAr);
    setShortDescriptionEn(t.shortDescriptionEn);
    setShortDescriptionAr(t.shortDescriptionAr);
    setDepartureLocationEn(t.departureLocationEn);
    setDepartureLocationAr(t.departureLocationAr);
    setDurationDays(t.durationDays);
    setPrice(t.price ? String(t.price) : '');
    setCurrencyCode(t.currencyCode ?? 'EGP');
    setStatus(t.status);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      const payload = {
        slug: editing?.slug ?? nameEn.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        nameEn: nameEn.trim(),
        nameAr: nameAr.trim(),
        shortDescriptionEn: shortDescriptionEn.trim(),
        shortDescriptionAr: shortDescriptionAr.trim(),
        fullDescriptionEn: shortDescriptionEn.trim(),
        fullDescriptionAr: shortDescriptionAr.trim(),
        departureLocationEn: departureLocationEn.trim(),
        departureLocationAr: departureLocationAr.trim(),
        durationDays,
        price: price ? Number(price) : null,
        currencyCode: price ? currencyCode : null,
        status,
      };
      if (editing) {
        await api.updateTrip(editing.id, payload);
        return;
      }
      await api.createTrip(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-trips'] });
      setModalOpen(false);
      pushToast(editing ? 'Trip updated.' : 'Trip created.', 'success');
    },
    onError: () => pushToast('Failed to save trip record.', 'error'),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api.archiveTrip(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-trips'] });
      setArchiveTarget(null);
      pushToast('Trip archived.', 'success');
    },
    onError: () => pushToast('Unable to archive trip.', 'error'),
  });

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const filtered = trips.filter(
    (t) =>
      !filter.trim() ||
      t.nameEn.toLowerCase().includes(filter.toLowerCase()) ||
      t.nameAr.includes(filter),
  );

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Trips & Tours' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Trips & Tours Management</h1>
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
              Manage bilingual itineraries, departure points, durations, and publication status.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter trips..."
              className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3.5 py-2 text-sm"
            />
            {hasPermission('trips.create') && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Trip</span>
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-sm text-[#5A636C] dark:text-[#B5C0CC]">Loading trips...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5A636C] dark:text-[#B5C0CC]">
              No trips published yet. Use &ldquo;Add Trip&rdquo; to publish verified itineraries.
            </div>
          ) : (
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">Trip (EN / AR)</th>
                  <th className="px-4 py-3 text-start font-semibold">Departure</th>
                  <th className="px-4 py-3 text-start font-semibold">Duration</th>
                  <th className="px-4 py-3 text-start font-semibold">Status</th>
                  <th className="px-4 py-3 text-end font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {filtered.map((trip) => (
                  <tr key={trip.id} className="hover:bg-[#10243A]/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{trip.nameEn}</p>
                      <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{trip.nameAr}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">{trip.departureLocationEn}</td>
                    <td className="px-4 py-3 text-xs tabular-nums">{trip.durationDays} days</td>
                    <td className="px-4 py-3"><StatusBadge status={trip.status} /></td>
                    <td className="px-4 py-3 text-end space-x-2">
                      {hasPermission('trips.update') && (
                        <button type="button" onClick={() => openEdit(trip)} className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs hover:border-[#4C8C8A]">
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      )}
                      {hasPermission('trips.delete') && (
                        <button type="button" onClick={() => setArchiveTarget(trip)} className="inline-flex items-center gap-1 rounded border border-red-500/25 px-2.5 py-1 text-xs text-red-600 dark:text-red-400">
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                          <span>Archive</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {modalOpen && (
        <div role="dialog" aria-modal="true" className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] p-6 space-y-4 shadow-2xl"
          >
            <h2 className="text-lg font-bold">{editing ? 'Edit Trip' : 'Create Verified Trip'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium mb-1">Title (English)</label>
                <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Title (Arabic)</label>
                <input required dir="rtl" value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Departure (English)</label>
                <input required value={departureLocationEn} onChange={(e) => setDepartureLocationEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Departure (Arabic)</label>
                <input required dir="rtl" value={departureLocationAr} onChange={(e) => setDepartureLocationAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Duration (Days)</label>
                <input type="number" min={1} max={60} value={durationDays} onChange={(e) => setDurationDays(Number(e.target.value) || 1)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Status</label>
                <select value={status} onChange={(e) => {
                  const value = Object.values(PublicationStatus).find((option) => option === (e.target.value as PublicationStatus));
                  if (value) setStatus(value);
                }} className="w-full rounded-lg border px-3 py-2 text-sm bg-white dark:bg-[#0B1827]">
                  {Object.values(PublicationStatus).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Price (optional)</label>
                <input type="number" min={0} value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Inquiry only if blank" className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Currency</label>
                <input value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium mb-1">Summary (English)</label>
                <textarea required rows={3} value={shortDescriptionEn} onChange={(e) => setShortDescriptionEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Summary (Arabic)</label>
                <textarea required dir="rtl" rows={3} value={shortDescriptionAr} onChange={(e) => setShortDescriptionAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border px-4 py-2 text-xs font-medium">Cancel</button>
              <button type="submit" disabled={saveMutation.isPending} className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]">
                {saveMutation.isPending ? 'Saving...' : 'Save Trip'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Trip?"
        description={`Archive "${archiveTarget?.nameEn ?? ''}" from public listings?`}
        confirmLabel="Archive"
        destructive
        onCancel={() => setArchiveTarget(null)}
        onConfirm={() => {
          if (archiveTarget) archiveMutation.mutate(archiveTarget.id);
        }}
      />
    </DashboardShell>
  );
}
