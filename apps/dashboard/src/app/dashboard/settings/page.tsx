'use client';

import { useEffect, useState, type SyntheticEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useDashboardToast } from '@/components/ui/ToastProvider';
import { useDashboardAuth } from '@/lib/auth-context';

export default function SettingsAdminPage() {
  const { api, hasPermission } = useDashboardAuth();
  const { pushToast } = useDashboardToast();

  const [businessNameEn, setBusinessNameEn] = useState('Adnan Tours');
  const [businessNameAr, setBusinessNameAr] = useState('عدنان تورز');
  const [taglineEn, setTaglineEn] = useState('Your gateway to Egypt and beyond.');
  const [taglineAr, setTaglineAr] = useState('بوابتك إلى مصر والعالم.');
  const [phone, setPhone] = useState('01114141014');
  const [whatsAppNumber, setWhatsAppNumber] = useState('201114141014');
  const [email, setEmail] = useState('info@adnan-tours.com');
  const [addressEn, setAddressEn] = useState('Sarayat El Maadi, Street 5, Building 3B, Ground Floor, Cairo, Egypt');
  const [addressAr, setAddressAr] = useState('سرايات المعادي، شارع 5، عمارة 3ب، الدور الأرضي، القاهرة، مصر');
  const [businessHoursEn, setBusinessHoursEn] = useState('Sunday – Thursday, 9:00 AM – 6:00 PM');
  const [businessHoursAr, setBusinessHoursAr] = useState('الأحد – الخميس، 9:00 صباحاً – 6:00 مساءً');

  useEffect(() => {
    api
      .getPublicSettings()
      .then((s) => {
        setBusinessNameEn(s.businessNameEn);
        setBusinessNameAr(s.businessNameAr);
        setTaglineEn(s.taglineEn);
        setTaglineAr(s.taglineAr);
        setPhone(s.phone);
        setWhatsAppNumber(s.whatsAppNumber);
        setEmail(s.email);
        setAddressEn(s.addressEn);
        setAddressAr(s.addressAr);
        if (s.businessHoursEn) setBusinessHoursEn(s.businessHoursEn);
        if (s.businessHoursAr) setBusinessHoursAr(s.businessHoursAr);
      })
      .catch(() => {});
  }, [api]);

  const saveMutation = useMutation({
    mutationFn: () =>
      api.updateSettings({
        businessNameEn,
        businessNameAr,
        taglineEn,
        taglineAr,
        phone,
        whatsAppNumber,
        email,
        addressEn,
        addressAr,
        businessHoursEn,
        businessHoursAr,
        socialLinksJson: '{}',
      }),
    onSuccess: () => pushToast('Business settings saved.', 'success'),
    onError: () => pushToast('Unable to save settings.', 'error'),
  });

  const handleSubmit = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    saveMutation.mutate();
  };

  return (
    <DashboardShell>
      <div className="max-w-3xl space-y-6">
        <Breadcrumbs items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'Business Settings' }]} />
        <h1 className="text-2xl font-bold">Business Settings</h1>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-4 text-sm"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium mb-1">Business Name (EN)</label>
              <input value={businessNameEn} onChange={(e) => setBusinessNameEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Business Name (AR)</label>
              <input dir="rtl" value={businessNameAr} onChange={(e) => setBusinessNameAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Tagline (EN)</label>
              <input value={taglineEn} onChange={(e) => setTaglineEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Tagline (AR)</label>
              <input dir="rtl" value={taglineAr} onChange={(e) => setTaglineAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Verified Phone</label>
              <input value={phone} onChange={(e) => setPhone(e.target.value)} dir="ltr" className="w-full rounded-lg border px-3 py-2 bg-transparent tabular-nums" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">WhatsApp Number</label>
              <input value={whatsAppNumber} onChange={(e) => setWhatsAppNumber(e.target.value)} dir="ltr" className="w-full rounded-lg border px-3 py-2 bg-transparent tabular-nums" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Contact Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} dir="ltr" className="w-full rounded-lg border px-3 py-2 bg-transparent" />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium mb-1">Cairo Office Address (EN)</label>
              <input value={addressEn} onChange={(e) => setAddressEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Cairo Office Address (AR)</label>
              <input dir="rtl" value={addressAr} onChange={(e) => setAddressAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Business Hours (EN)</label>
              <input value={businessHoursEn} onChange={(e) => setBusinessHoursEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Business Hours (AR)</label>
              <input dir="rtl" value={businessHoursAr} onChange={(e) => setBusinessHoursAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 bg-transparent" />
            </div>
          </div>

          <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
            Online checkout remains disabled until payment merchant credentials are configured server-side.
          </p>

          {hasPermission('settings.manage') && (
            <div className="pt-2">
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-2.5 text-xs font-semibold text-white dark:text-[#10243A]"
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                <span>{saveMutation.isPending ? 'Saving...' : 'Save Settings'}</span>
              </button>
            </div>
          )}
        </form>
      </div>
    </DashboardShell>
  );
}
