'use client';

import { useState, type SyntheticEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { PublicationStatus, type OfferDto } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDashboardToast } from '@/components/ui/ToastProvider';
import { useDashboardAuth } from '@/lib/auth-context';

export default function OffersAdminPage() {
  const { api, user, hasPermission } = useDashboardAuth();
  const { pushToast } = useDashboardToast();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<OfferDto | null>(null);
  const [archiveTarget, setArchiveTarget] = useState<OfferDto | null>(null);

  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [discountPercent, setDiscountPercent] = useState('');
  const [startsAtUtc, setStartsAtUtc] = useState(new Date().toISOString().slice(0, 10));
  const [endsAtUtc, setEndsAtUtc] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [status, setStatus] = useState<PublicationStatus>(PublicationStatus.Draft);

  const { data: offers = [], isLoading } = useQuery({
    queryKey: ['admin-offers'],
    queryFn: () => api.listAdminOffers(),
    enabled: Boolean(user),
  });

  const openCreate = () => {
    setEditing(null);
    setTitleEn('');
    setTitleAr('');
    setDescriptionEn('');
    setDescriptionAr('');
    setDiscountPercent('');
    setStartsAtUtc(new Date().toISOString().slice(0, 10));
    setEndsAtUtc(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
    setStatus(PublicationStatus.Draft);
    setModalOpen(true);
  };

  const openEdit = (offer: OfferDto) => {
    setEditing(offer);
    setTitleEn(offer.titleEn);
    setTitleAr(offer.titleAr);
    setDescriptionEn(offer.descriptionEn);
    setDescriptionAr(offer.descriptionAr);
    setDiscountPercent(offer.discountPercent ? String(offer.discountPercent) : '');
    setStartsAtUtc(offer.startsAtUtc.slice(0, 10));
    setEndsAtUtc(offer.endsAtUtc.slice(0, 10));
    setStatus(offer.status);
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: async (): Promise<void> => {
      const payload = {
        slug: editing?.slug ?? titleEn.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        titleEn: titleEn.trim(),
        titleAr: titleAr.trim(),
        descriptionEn: descriptionEn.trim(),
        descriptionAr: descriptionAr.trim(),
        discountPercent: discountPercent ? Number(discountPercent) : null,
        startsAtUtc: new Date(startsAtUtc).toISOString(),
        endsAtUtc: new Date(endsAtUtc).toISOString(),
        status,
      };
      if (editing) {
        await api.updateOffer(editing.id, payload);
        return;
      }
      await api.createOffer(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-offers'] });
      setModalOpen(false);
      pushToast(editing ? 'Offer updated.' : 'Offer created.', 'success');
    },
    onError: () => pushToast('Failed to save offer.', 'error'),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api.archiveOffer(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin-offers'] });
      setArchiveTarget(null);
      pushToast('Offer archived.', 'success');
    },
    onError: () => pushToast('Unable to archive offer.', 'error'),
  });

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Offers & Promotions' }]} />

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Offers & Promotions</h1>
            <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
              Configure promotional windows, discount percentages, and bilingual copy.
            </p>
          </div>
          {hasPermission('offers.manage') && (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create Offer</span>
            </button>
          )}
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] overflow-x-auto">
          {isLoading ? (
            <div className="p-8 text-sm text-[#5A636C] dark:text-[#B5C0CC]">Loading offers...</div>
          ) : offers.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#5A636C] dark:text-[#B5C0CC]">
              No active promotions yet. Create seasonal offers when authorized by management.
            </div>
          ) : (
            <table className="w-full text-start text-sm">
              <thead className="border-b border-[#10243A]/10 dark:border-white/10 text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                <tr>
                  <th className="px-4 py-3 text-start font-semibold">Offer (EN / AR)</th>
                  <th className="px-4 py-3 text-start font-semibold">Window</th>
                  <th className="px-4 py-3 text-start font-semibold">Discount</th>
                  <th className="px-4 py-3 text-start font-semibold">Status</th>
                  <th className="px-4 py-3 text-end font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#10243A]/10 dark:divide-white/10">
                {offers.map((offer) => (
                  <tr key={offer.id} className="hover:bg-[#10243A]/5 dark:hover:bg-white/5">
                    <td className="px-4 py-3">
                      <p className="font-semibold">{offer.titleEn}</p>
                      <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{offer.titleAr}</p>
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      {new Date(offer.startsAtUtc).toLocaleDateString()} – {new Date(offer.endsAtUtc).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-xs tabular-nums">
                      {offer.discountPercent ? `${offer.discountPercent}%` : '—'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={offer.status} /></td>
                    <td className="px-4 py-3 text-end space-x-2">
                      {hasPermission('offers.manage') && (
                        <>
                          <button type="button" onClick={() => openEdit(offer)} className="inline-flex items-center gap-1 rounded border px-2.5 py-1 text-xs">
                            <Pencil className="h-3 w-3" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button type="button" onClick={() => setArchiveTarget(offer)} className="inline-flex items-center gap-1 rounded border border-red-500/25 px-2.5 py-1 text-xs text-red-600 dark:text-red-400">
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                            <span>Archive</span>
                          </button>
                        </>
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
          <form onSubmit={handleSubmit} className="w-full max-w-2xl rounded-xl border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] p-6 space-y-4 shadow-2xl">
            <h2 className="text-lg font-bold">{editing ? 'Edit Offer' : 'Create Seasonal Offer'}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-medium mb-1">Title (English)</label>
                <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Title (Arabic)</label>
                <input required dir="rtl" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Start Date</label>
                <input type="date" required value={startsAtUtc} onChange={(e) => setStartsAtUtc(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">End Date</label>
                <input type="date" required value={endsAtUtc} onChange={(e) => setEndsAtUtc(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Discount % (optional)</label>
                <input type="number" min={1} max={90} value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm bg-transparent" />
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
                {saveMutation.isPending ? 'Saving...' : 'Save Offer'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Offer?"
        description={`Archive "${archiveTarget?.titleEn ?? ''}" from seasonal promotions?`}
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
