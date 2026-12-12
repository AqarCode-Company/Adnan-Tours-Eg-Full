import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Archive, Edit3, Plus, X } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import type { CarItem, HotelItem, OfferItem, TripItem } from '../../lib/types';
import { StatusBadge } from '../../components/InquiryWidgets';
import { ModalPresence, RevealSection, SPRING_SNAPPY } from '../../components/MotionPrimitives';
import { DatePickerField, SelectField } from '../../components/FormControls';

export function AdminHotelsPage() {
  const { locale, apiFetch, hasPermission, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<HotelItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<HotelItem | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [destinationNameEn, setDestinationNameEn] = useState('Cairo');
  const [destinationNameAr, setDestinationNameAr] = useState('القاهرة');
  const [addressEn, setAddressEn] = useState('');
  const [addressAr, setAddressAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [verifiedStarRating, setVerifiedStarRating] = useState('');
  const [startingPrice, setStartingPrice] = useState('');
  const [amenitiesText, setAmenitiesText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [status, setStatus] = useState<'Draft' | 'Published' | 'Archived'>('Published');

  const load = useCallback(() => {
    apiFetch<HotelItem[]>('/admin/catalog/hotels')
      .then(setItems)
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setNameEn('');
    setNameAr('');
    setDestinationNameEn('Cairo');
    setDestinationNameAr('القاهرة');
    setAddressEn('');
    setAddressAr('');
    setDescriptionEn('');
    setDescriptionAr('');
    setVerifiedStarRating('');
    setStartingPrice('');
    setAmenitiesText('');
    setImageUrl('');
    setIsFeatured(true);
    setStatus('Published');
    setModalOpen(true);
  }

  function openEdit(h: HotelItem) {
    setEditing(h);
    setNameEn(h.nameEn);
    setNameAr(h.nameAr);
    setDestinationNameEn(h.destinationNameEn);
    setDestinationNameAr(h.destinationNameAr);
    setAddressEn(h.addressEn);
    setAddressAr(h.addressAr);
    setDescriptionEn(h.descriptionEn);
    setDescriptionAr(h.descriptionAr);
    setVerifiedStarRating(h.verifiedStarRating ? String(h.verifiedStarRating) : '');
    setStartingPrice(h.startingPrice ? String(h.startingPrice) : '');
    setAmenitiesText((h.amenities ?? []).join(', '));
    setImageUrl(h.images?.[0] ?? '');
    setIsFeatured(h.isFeatured);
    setStatus((h.status as 'Draft' | 'Published' | 'Archived') || 'Published');
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      nameEn,
      nameAr,
      destinationNameEn,
      destinationNameAr,
      addressEn,
      addressAr,
      descriptionEn,
      descriptionAr,
      verifiedStarRating: verifiedStarRating ? Number(verifiedStarRating) : null,
      startingPrice: startingPrice ? Number(startingPrice) : null,
      currencyCode: 'EGP',
      amenities: amenitiesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
      isFeatured,
      status,
    };
    try {
      if (editing) {
        await apiFetch(`/admin/catalog/hotels/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await apiFetch('/admin/catalog/hotels', { method: 'POST', body: JSON.stringify(body) });
      }
      pushToast('success', isAr ? 'تم حفظ بيانات الفندق' : 'Hotel saved');
      setModalOpen(false);
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function archiveItem(id: string) {
    try {
      await apiFetch(`/admin/catalog/hotels/${id}`, { method: 'DELETE' });
      pushToast('info', isAr ? 'تمت أرشفة الفندق' : 'Hotel archived');
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-5">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إدارة الفنادق' : 'Hotels Catalog'}
        </h1>
        {hasPermission('hotels.create') && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة فندق' : 'Add Hotel'}</span>
          </motion.button>
        )}
      </RevealSection>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
              <th className="p-3.5 text-start">{isAr ? 'الفندق' : 'Hotel'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الوجهة' : 'Destination'}</th>
              <th className="p-3.5 text-start">{isAr ? 'السعر الاسترشادي' : 'Rate'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
              <th className="p-3.5 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'لم يتم إضافة فنادق بعد.' : 'No hotels in catalog yet.'}
                </td>
              </tr>
            ) : (
              items.map((h) => (
                <tr key={h.id}>
                  <td className="p-3.5">
                    <div className="font-bold">{isAr ? h.nameAr : h.nameEn}</div>
                    <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? h.nameEn : h.nameAr}</div>
                  </td>
                  <td className="p-3.5">{isAr ? h.destinationNameAr : h.destinationNameEn}</td>
                  <td className="p-3.5 tabular-nums">
                    {h.startingPrice ? `${h.startingPrice.toLocaleString()} ${h.currencyCode ?? 'EGP'}` : 'Inquiry Only'}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge status={h.status} />
                  </td>
                  <td className="p-3.5 text-end space-x-2 rtl:space-x-reverse">
                    <button type="button" onClick={() => openEdit(h)} className="text-[#4c8c8a] hover:underline inline-flex items-center gap-1">
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>{isAr ? 'تعديل' : 'Edit'}</span>
                    </button>
                    {hasPermission('hotels.delete') && (
                      <button type="button" onClick={() => archiveItem(h.id)} className="text-red-600 hover:underline inline-flex items-center gap-1">
                        <Archive className="w-3.5 h-3.5" />
                        <span>{isAr ? 'أرشفة' : 'Archive'}</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalPresence open={modalOpen} onClose={() => setModalOpen(false)}>
        <form
          onSubmit={save}
          className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/20 dark:border-[#d9c8a7]/25 p-6 space-y-4 my-8 shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 pb-3">
            <h2 className="text-base font-bold">
              {editing ? (isAr ? 'تعديل فندق' : 'Edit Hotel') : isAr ? 'إضافة فندق جديد' : 'New Hotel'}
            </h2>
            <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Name (English) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input required value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="الاسم (بالعربية) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={destinationNameEn} onChange={(e) => setDestinationNameEn(e.target.value)} placeholder="Destination (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={destinationNameAr} onChange={(e) => setDestinationNameAr(e.target.value)} placeholder="الوجهة (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={addressEn} onChange={(e) => setAddressEn(e.target.value)} placeholder="Address (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={addressAr} onChange={(e) => setAddressAr(e.target.value)} placeholder="العنوان (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input type="number" min={1} max={5} value={verifiedStarRating} onChange={(e) => setVerifiedStarRating(e.target.value)} placeholder="Verified Stars (1-5 optional)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input type="number" value={startingPrice} onChange={(e) => setStartingPrice(e.target.value)} placeholder="Starting Price EGP (optional)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <textarea rows={3} value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} placeholder="Description (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <textarea rows={3} value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} placeholder="الوصف (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input value={amenitiesText} onChange={(e) => setAmenitiesText(e.target.value)} placeholder="Amenities comma-separated (WiFi, Pool...)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Cover Image URL (/uploads/... or /src/assets/images/...)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2">
            <div className="flex items-center gap-4">
              <SelectField
                value={status}
                onChange={(v) => setStatus(v as 'Draft' | 'Published' | 'Archived')}
                className="min-w-[140px]"
                triggerClassName="!py-2 !text-xs"
                options={[
                  { value: 'Draft', label: 'Draft' },
                  { value: 'Published', label: 'Published' },
                  { value: 'Archived', label: 'Archived' },
                ]}
              />
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-[#4c8c8a]" />
                <span>{isAr ? 'مميز في الرئيسية' : 'Featured on Home'}</span>
              </label>
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
              {isAr ? 'حفظ ونشر' : 'Save Hotel'}
            </button>
          </div>
        </form>
      </ModalPresence>
    </div>
  );
}

export function AdminTripsPage() {
  const { locale, apiFetch, hasPermission, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<TripItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<TripItem | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [destinationNameEn, setDestinationNameEn] = useState('Luxor');
  const [destinationNameAr, setDestinationNameAr] = useState('الأقصر');
  const [durationDays, setDurationDays] = useState('3');
  const [departureLocationEn, setDepartureLocationEn] = useState('Cairo');
  const [departureLocationAr, setDepartureLocationAr] = useState('القاهرة');
  const [shortDescriptionEn, setShortDescriptionEn] = useState('');
  const [shortDescriptionAr, setShortDescriptionAr] = useState('');
  const [price, setPrice] = useState('');
  const [inclusionsText, setInclusionsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(true);
  const [status, setStatus] = useState<'Draft' | 'Published' | 'Archived'>('Published');

  const load = useCallback(() => {
    apiFetch<TripItem[]>('/admin/catalog/trips')
      .then(setItems)
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setNameEn('');
    setNameAr('');
    setDestinationNameEn('Luxor');
    setDestinationNameAr('الأقصر');
    setDurationDays('3');
    setDepartureLocationEn('Cairo');
    setDepartureLocationAr('القاهرة');
    setShortDescriptionEn('');
    setShortDescriptionAr('');
    setPrice('');
    setInclusionsText('');
    setImageUrl('');
    setIsFeatured(true);
    setStatus('Published');
    setModalOpen(true);
  }

  function openEdit(t: TripItem) {
    setEditing(t);
    setNameEn(t.nameEn);
    setNameAr(t.nameAr);
    setDestinationNameEn(t.destinationNameEn);
    setDestinationNameAr(t.destinationNameAr);
    setDurationDays(String(t.durationDays));
    setDepartureLocationEn(t.departureLocationEn);
    setDepartureLocationAr(t.departureLocationAr);
    setShortDescriptionEn(t.shortDescriptionEn);
    setShortDescriptionAr(t.shortDescriptionAr);
    setPrice(t.price ? String(t.price) : '');
    setInclusionsText((t.inclusions ?? []).join(', '));
    setImageUrl(t.images?.[0] ?? '');
    setIsFeatured(t.isFeatured);
    setStatus((t.status as 'Draft' | 'Published' | 'Archived') || 'Published');
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      nameEn,
      nameAr,
      destinationNameEn,
      destinationNameAr,
      durationDays: Math.max(1, Number(durationDays) || 1),
      departureLocationEn,
      departureLocationAr,
      shortDescriptionEn,
      shortDescriptionAr,
      fullDescriptionEn: shortDescriptionEn,
      fullDescriptionAr: shortDescriptionAr,
      price: price ? Number(price) : null,
      currencyCode: 'EGP',
      inclusions: inclusionsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
      isFeatured,
      status,
    };
    try {
      if (editing) {
        await apiFetch(`/admin/catalog/trips/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await apiFetch('/admin/catalog/trips', { method: 'POST', body: JSON.stringify(body) });
      }
      pushToast('success', isAr ? 'تم حفظ الرحلة' : 'Trip saved');
      setModalOpen(false);
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function archiveItem(id: string) {
    try {
      await apiFetch(`/admin/catalog/trips/${id}`, { method: 'DELETE' });
      pushToast('info', isAr ? 'تمت أرشفة الرحلة' : 'Trip archived');
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-5">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إدارة الرحلات والبرامج' : 'Trips & Tours Catalog'}
        </h1>
        {hasPermission('trips.create') && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={SPRING_SNAPPY}
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'إضافة رحلة' : 'Add Trip'}</span>
          </motion.button>
        )}
      </RevealSection>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
              <th className="p-3.5 text-start">{isAr ? 'البرنامج' : 'Trip'}</th>
              <th className="p-3.5 text-start">{isAr ? 'المدة' : 'Days'}</th>
              <th className="p-3.5 text-start">{isAr ? 'السعر' : 'Price'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
              <th className="p-3.5 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'لا توجد رحلات مضافة بعد.' : 'No trips added yet.'}
                </td>
              </tr>
            ) : (
              items.map((t) => (
                <tr key={t.id}>
                  <td className="p-3.5 font-bold">{isAr ? t.nameAr : t.nameEn}</td>
                  <td className="p-3.5 tabular-nums">{t.durationDays}</td>
                  <td className="p-3.5 tabular-nums">
                    {t.price ? `${t.price.toLocaleString()} ${t.currencyCode ?? 'EGP'}` : 'On Request'}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="p-3.5 text-end space-x-2 rtl:space-x-reverse">
                    <button type="button" onClick={() => openEdit(t)} className="text-[#4c8c8a] hover:underline">
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                    {hasPermission('trips.delete') && (
                      <button type="button" onClick={() => archiveItem(t.id)} className="text-red-600 hover:underline">
                        {isAr ? 'أرشفة' : 'Archive'}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalPresence open={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="w-full max-w-2xl rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/20 p-6 space-y-4 my-8 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#10243a]/10 pb-3">
            <h2 className="text-base font-bold">{editing ? (isAr ? 'تعديل رحلة' : 'Edit Trip') : isAr ? 'رحلة جديدة' : 'New Trip'}</h2>
            <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input required value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Trip Name (EN) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input required value={nameAr} onChange={(e) => setNameAr(e.target.value)} placeholder="اسم الرحلة (AR) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={destinationNameEn} onChange={(e) => setDestinationNameEn(e.target.value)} placeholder="Destination (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={destinationNameAr} onChange={(e) => setDestinationNameAr(e.target.value)} placeholder="الوجهة (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={departureLocationEn} onChange={(e) => setDepartureLocationEn(e.target.value)} placeholder="Departure City (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={departureLocationAr} onChange={(e) => setDepartureLocationAr(e.target.value)} placeholder="نقطة الانطلاق (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input type="number" min={1} value={durationDays} onChange={(e) => setDurationDays(e.target.value)} placeholder="Duration Days" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price EGP (optional)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <textarea rows={3} value={shortDescriptionEn} onChange={(e) => setShortDescriptionEn(e.target.value)} placeholder="Description (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <textarea rows={3} value={shortDescriptionAr} onChange={(e) => setShortDescriptionAr(e.target.value)} placeholder="الوصف (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input value={inclusionsText} onChange={(e) => setInclusionsText(e.target.value)} placeholder="Inclusions comma-separated" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL (/uploads/... or /src/assets/images/...)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs pt-2">
            <div className="flex items-center gap-4">
              <SelectField
                value={status}
                onChange={(v) => setStatus(v as 'Draft' | 'Published' | 'Archived')}
                className="min-w-[140px]"
                triggerClassName="!py-2 !text-xs"
                options={[
                  { value: 'Draft', label: 'Draft' },
                  { value: 'Published', label: 'Published' },
                  { value: 'Archived', label: 'Archived' },
                ]}
              />
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="accent-[#4c8c8a]" />
                <span>{isAr ? 'مميز في الرئيسية' : 'Featured on Home'}</span>
              </label>
            </div>
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
              {isAr ? 'حفظ' : 'Save Trip'}
            </button>
          </div>
        </form>
      </ModalPresence>
    </div>
  );
}

export function AdminCarsPage() {
  const { locale, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<CarItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CarItem | null>(null);

  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState('2026');
  const [transmission, setTransmission] = useState('Automatic');
  const [passengerCapacity, setPassengerCapacity] = useState('4');
  const [luggageCapacity, setLuggageCapacity] = useState('2');
  const [dailyPrice, setDailyPrice] = useState('');
  const [rentalConditionsEn, setRentalConditionsEn] = useState('');
  const [rentalConditionsAr, setRentalConditionsAr] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState<'Draft' | 'Published' | 'Archived'>('Published');

  const load = useCallback(() => {
    apiFetch<CarItem[]>('/admin/catalog/cars')
      .then(setItems)
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  function openNew() {
    setEditing(null);
    setMake('');
    setModel('');
    setYear('2026');
    setTransmission('Automatic');
    setPassengerCapacity('4');
    setLuggageCapacity('2');
    setDailyPrice('');
    setRentalConditionsEn('');
    setRentalConditionsAr('');
    setImageUrl('');
    setStatus('Published');
    setModalOpen(true);
  }

  function openEdit(c: CarItem) {
    setEditing(c);
    setMake(c.make);
    setModel(c.model);
    setYear(String(c.year));
    setTransmission(c.transmission);
    setPassengerCapacity(String(c.passengerCapacity));
    setLuggageCapacity(String(c.luggageCapacity));
    setDailyPrice(c.dailyPrice ? String(c.dailyPrice) : '');
    setRentalConditionsEn(c.rentalConditionsEn ?? '');
    setRentalConditionsAr(c.rentalConditionsAr ?? '');
    setImageUrl(c.images?.[0] ?? '');
    setStatus((c.status as 'Draft' | 'Published' | 'Archived') || 'Published');
    setModalOpen(true);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const body = {
      make,
      model,
      year: Number(year) || 2026,
      transmission,
      passengerCapacity: Number(passengerCapacity) || 4,
      luggageCapacity: Number(luggageCapacity) || 2,
      dailyPrice: dailyPrice ? Number(dailyPrice) : null,
      currencyCode: 'EGP',
      rentalConditionsEn,
      rentalConditionsAr,
      images: imageUrl.trim() ? [imageUrl.trim()] : [],
      isFeatured: true,
      status,
    };
    try {
      if (editing) {
        await apiFetch(`/admin/catalog/cars/${editing.id}`, { method: 'PUT', body: JSON.stringify(body) });
      } else {
        await apiFetch('/admin/catalog/cars', { method: 'POST', body: JSON.stringify(body) });
      }
      pushToast('success', isAr ? 'تم حفظ السيارة' : 'Vehicle saved');
      setModalOpen(false);
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function archiveItem(id: string) {
    try {
      await apiFetch(`/admin/catalog/cars/${id}`, { method: 'DELETE' });
      pushToast('info', isAr ? 'تمت أرشفة السيارة' : 'Vehicle archived');
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-5">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إدارة أسطول السيارات' : 'Car Rental Fleet'}
        </h1>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          transition={SPRING_SNAPPY}
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
        >
          <Plus className="w-4 h-4" />
          <span>{isAr ? 'إضافة سيارة' : 'Add Vehicle'}</span>
        </motion.button>
      </RevealSection>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-[#5a636c] dark:text-[#b5c0cc]">
              <th className="p-3.5 text-start">{isAr ? 'المركبة' : 'Vehicle'}</th>
              <th className="p-3.5 text-start">{isAr ? 'المقاعد' : 'Seats'}</th>
              <th className="p-3.5 text-start">{isAr ? 'اليومي' : 'Daily Rate'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
              <th className="p-3.5 text-end">{isAr ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
            {items.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'لم يتم إضافة سيارات بعد.' : 'No vehicles added yet.'}
                </td>
              </tr>
            ) : (
              items.map((c) => (
                <tr key={c.id}>
                  <td className="p-3.5 font-bold">
                    {c.make} {c.model} ({c.year})
                  </td>
                  <td className="p-3.5 tabular-nums">{c.passengerCapacity}</td>
                  <td className="p-3.5 tabular-nums">
                    {c.dailyPrice ? `${c.dailyPrice.toLocaleString()} ${c.currencyCode ?? 'EGP'}` : 'On Request'}
                  </td>
                  <td className="p-3.5">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="p-3.5 text-end space-x-2 rtl:space-x-reverse">
                    <button type="button" onClick={() => openEdit(c)} className="text-[#4c8c8a] hover:underline">
                      {isAr ? 'تعديل' : 'Edit'}
                    </button>
                    <button type="button" onClick={() => archiveItem(c.id)} className="text-red-600 hover:underline">
                      {isAr ? 'أرشفة' : 'Archive'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <ModalPresence open={modalOpen} onClose={() => setModalOpen(false)}>
        <form onSubmit={save} className="w-full max-w-xl rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/20 p-6 space-y-4 shadow-2xl">
          <div className="flex items-center justify-between border-b border-[#10243a]/10 pb-3">
            <h2 className="text-base font-bold">{editing ? (isAr ? 'تعديل سيارة' : 'Edit Vehicle') : isAr ? 'إضافة سيارة' : 'New Vehicle'}</h2>
            <button type="button" onClick={() => setModalOpen(false)} className="p-1.5 rounded-lg hover:bg-black/5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <input required value={make} onChange={(e) => setMake(e.target.value)} placeholder="Make (e.g. Mercedes) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input required value={model} onChange={(e) => setModel(e.target.value)} placeholder="Model (e.g. E200) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input type="number" value={year} onChange={(e) => setYear(e.target.value)} placeholder="Year" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <SelectField
              value={transmission}
              onChange={setTransmission}
              triggerClassName="!text-xs"
              options={[
                { value: 'Automatic', label: 'Automatic' },
                { value: 'Manual', label: 'Manual' },
              ]}
            />
            <input type="number" value={passengerCapacity} onChange={(e) => setPassengerCapacity(e.target.value)} placeholder="Seats" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input type="number" value={luggageCapacity} onChange={(e) => setLuggageCapacity(e.target.value)} placeholder="Luggage" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input type="number" value={dailyPrice} onChange={(e) => setDailyPrice(e.target.value)} placeholder="Daily Rate EGP (optional)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={rentalConditionsEn} onChange={(e) => setRentalConditionsEn(e.target.value)} placeholder="Conditions (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input value={rentalConditionsAr} onChange={(e) => setRentalConditionsAr(e.target.value)} placeholder="الشروط (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div className="flex items-center justify-between text-xs pt-2">
            <SelectField
              value={status}
              onChange={(v) => setStatus(v as 'Draft' | 'Published' | 'Archived')}
              className="min-w-[140px]"
              triggerClassName="!py-2 !text-xs"
              options={[
                { value: 'Draft', label: 'Draft' },
                { value: 'Published', label: 'Published' },
                { value: 'Archived', label: 'Archived' },
              ]}
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
              {isAr ? 'حفظ' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </ModalPresence>
    </div>
  );
}

export function AdminOffersPage() {
  const { locale, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<OfferItem[]>([]);
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionAr, setDescriptionAr] = useState('');
  const [discountPercent, setDiscountPercent] = useState('');
  const [endsAt, setEndsAt] = useState(() => new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10));

  const load = useCallback(() => {
    apiFetch<OfferItem[]>('/admin/catalog/offers')
      .then(setItems)
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  async function createOffer(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/catalog/offers', {
        method: 'POST',
        body: JSON.stringify({
          titleEn,
          titleAr,
          descriptionEn,
          descriptionAr,
          discountPercent: discountPercent ? Number(discountPercent) : null,
          endsAtUtc: new Date(endsAt).toISOString(),
          status: 'Published',
        }),
      });
      setTitleEn('');
      setTitleAr('');
      setDescriptionEn('');
      setDescriptionAr('');
      setDiscountPercent('');
      pushToast('success', isAr ? 'تم نشر العرض' : 'Offer published');
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  async function removeOffer(id: string) {
    await apiFetch(`/admin/catalog/offers/${id}`, { method: 'DELETE' });
    load();
  }

  return (
    <div className="space-y-6">
      <RevealSection>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'العروض الترويجية' : 'Seasonal Offers'}
        </h1>
      </RevealSection>

      <form onSubmit={createOffer} className="adnan-card p-5 sm:p-6 space-y-3.5 text-xs">
        <div className="font-bold text-sm">{isAr ? 'نشر عرض جديد' : 'Create Offer'}</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input required value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Title (EN) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input required value={titleAr} onChange={(e) => setTitleAr(e.target.value)} placeholder="العنوان (AR) *" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input value={descriptionEn} onChange={(e) => setDescriptionEn(e.target.value)} placeholder="Description (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input value={descriptionAr} onChange={(e) => setDescriptionAr(e.target.value)} placeholder="التفاصيل (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input type="number" value={discountPercent} onChange={(e) => setDiscountPercent(e.target.value)} placeholder="Discount % (optional)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <DatePickerField
            value={endsAt}
            onChange={setEndsAt}
            placeholderAr="تاريخ انتهاء العرض"
            placeholderEn="Offer end date"
            triggerClassName="!text-xs"
            alignEnd
          />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
          {isAr ? 'نشر العرض' : 'Publish Offer'}
        </button>
      </form>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 text-[#5a636c]">
              <th className="p-3.5 text-start">{isAr ? 'العنوان' : 'Title'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الخصم' : 'Discount'}</th>
              <th className="p-3.5 text-start">{isAr ? 'ينتهي في' : 'Ends'}</th>
              <th className="p-3.5 text-end">{isAr ? 'أرشفة' : 'Archive'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10">
            {items.map((o) => (
              <tr key={o.id}>
                <td className="p-3.5 font-bold">{isAr ? o.titleAr : o.titleEn}</td>
                <td className="p-3.5 tabular-nums">{o.discountPercent ? `${o.discountPercent}%` : '—'}</td>
                <td className="p-3.5 tabular-nums">{new Date(o.endsAtUtc).toLocaleDateString()}</td>
                <td className="p-3.5 text-end">
                  <button type="button" onClick={() => removeOffer(o.id)} className="text-red-600 hover:underline">
                    {isAr ? 'أرشفة' : 'Archive'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
