'use client';

import { useState, type SyntheticEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PublicationStatus, type HotelDto } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDashboardToast } from '@/components/ui/ToastProvider';
import { useDashboardAuth } from '@/lib/auth-context';

export default function HotelsAdminPage() {
  const { api, user, hasPermission } = useDashboardAuth();
  const { pushToast } = useDashboardToast();
  const queryClient = useQueryClient();

  const [filter, setFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HotelDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<HotelDto | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [slug, setSlug] = useState('');
  const [addressEn, setAddressEn] = useState('');
  const [addressAr, setAddressAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [currencyCode, setCurrencyCode] = useState('EGP');
  const [status, setStatus] = useState<PublicationStatus>(PublicationStatus.Draft);

  const { data: hotels = [], isLoading } = useQuery({
    queryKey: ['admin-hotels'],
    queryFn: () => api.listAdminHotels(),
    enabled: Boolean(user),
  });

  const openCreate = () => {
    setEditing(null);
    setNameEn('');
    setNameAr('');
    setSlug('');
    setAddressEn('');
    setAddressAr('');
    setDescriptionEn('');
    setDescriptionAr('');
    setStartingPrice('');
    setCurrencyCode('EGP');
    setStatus(PublicationStatus.Draft);
    setModalOpen(true);
  };

  const openEdit = (h: HotelDto) => {
    setEditing(h);
    setNameEn(h.nameEn);
    setNameAr(h.nameAr);
    setSlug(h.slug);
    setAddressEn(h.addressEn);
    setAddressAr(h.addressAr);
    setDescriptionEn(h.descriptionEn);
    setDescriptionAr(h.descriptionAr);
    setStartingPrice(h.startingPrice ? String(h.startingPrice) : '');
    setCurrencyCode(h.currencyCode ?? 'EGP');
    setStatus(h.status);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      const payload = {
        slug: slug.trim() || nameEn.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        nameEn: nameEn.trim(),
        nameAr: nameAr.trim(),
        addressEn: addressEn.trim(),
        addressAr: addressAr.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionAr: descriptionAr.trim(),
        startingPrice: startingPrice ? Number(startingPrice) : null,
        currencyCode: startingPrice ? currencyCode : null,
        priceDisplayMode: startingPrice ? ('StartingFrom' as const) : ('InquiryOnly' as const),
        status,
      };
      if (editing) {
        await api.updateHotel(editing.id, payload);
        return;
      }
      await api.createHotel(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
      setModalOpen(false);
      pushToast(editing ? 'Hotel updated successfully.' : 'Hotel created successfully.', 'success');
    },
    onError: () => pushToast('Failed to save hotel record.', 'error'),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api.archiveHotel(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-hotels'] });
      setArchiveTarget(null);
      pushToast('Hotel archived.', 'success');
    },
    onError: () => pushToast('Unable to archive hotel.', 'error'),
  });

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  const filtered = hotels.filter(
    (h) =>
      !filter.trim() ||
      h.nameEn.toLowerCase().includes(filter.toLowerCase()) ||
      h.nameAr.includes(filter),
  );

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Hotels' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Hotels Management</h1>
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
              Publish verified bilingual properties and pricing rules.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <input
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Filter hotels..."
              className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3.5 py-2 text-sm"
            />
            {hasPermission('hotels.create') && (
              <button
                type="button"
                onClick={openCreate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Hotel</span>
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-sm text-[#5A636C] dark:text-[#B5C0CC]">Loading hotels...</div>
          ) : filtered.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5A636C] dark:text-[#B5C0CC]">
              No hotels added yet. Click &ldquo;Add Hotel&rdquo; to publish verified accommodation listings.
            </div>
          ) : (
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">Hotel (EN / AR)</th>
                  <th className="px-4 py-3 text-start font-semibold">Address</th>
                  <th className="px-4 py-3 text-start font-semibold">Pricing</th>
                  <th className="px-4 py-3 text-start font-semibold">Status</th>
                  <th className="px-4 py-3 text-end font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {filtered.map((hotel) => (
                  <tr key={hotel.id} className="hover:bg-[#10243A]/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{hotel.nameEn}</p>
                      <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{hotel.nameAr}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-[#5A636C] dark:text-[#B5C0CC]">{hotel.addressEn}</td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      {hotel.startingPrice
                        ? `${hotel.startingPrice} ${hotel.currencyCode ?? 'EGP'}`
                        : 'Inquiry only'}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={hotel.status} />
                    </td>
                    <td className="px-4 py-3 text-end space-x-2">
                      {hasPermission('hotels.update') && (
                        <button
                          type="button"
                          onClick={() => openEdit(hotel)}
                          className="inline-flex items-center gap-1 rounded border border-[#10243A]/15 dark:border-white/15 px-2.5 py-1 text-xs hover:border-[#4C8C8A]"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      )}
                      {hasPermission('hotels.delete') && (
                        <button
                          type="button"
                          onClick={() => setArchiveTarget(hotel)}
                          className="inline-flex items-center gap-1 rounded border border-red-500/25 px-2.5 py-1 text-xs text-red-600 dark:text-red-400 hover:bg-red-500/10"
                        >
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
            <h2 className="text-lg font-bold">{editing ? 'Edit Hotel' : 'Create Verified Hotel'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium mb-1">Name (English)</label>
                <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Name (Arabic)</label>
                <input required dir="rtl" value={nameAr} onChange={(e) => setNameAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Slug</label>
                <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated-from-name" className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Publication Status</label>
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
                <label className="block text-xs font-medium mb-1">Address (English)</label>
                <input required value={addressEn} onChange={(e) => setAddressEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Address (Arabic)</label>
                <input required dir="rtl" value={addressAr} onChange={(e) => setAddressAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Starting Price (optional)</label>
                <input type="number" min={0} value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} placeholder="Leave blank for Inquiry Only" className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Currency</label>
                <input value={currencyCode} onChange={(e) => setCurrencyCode(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium mb-1">Description (English)</label>
                <textarea required rows={3} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Description (Arabic)</label>
                <textarea required dir="rtl" rows={3} value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg border px-4 py-2 text-xs font-medium">Cancel</button>
              <button type="submit" disabled={saveMutation.isPending} className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]">
                {saveMutation.isPending ? 'Saving...' : 'Save Hotel'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Hotel?"
        description={`Archive "${archiveTarget?.nameEn ?? ''}" from the public catalog? Existing inquiry references remain intact.`}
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
