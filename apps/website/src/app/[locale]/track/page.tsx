'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import type { PublicInquiryStatusDto } from '@adnan-tours/shared-types';
import { browserApiClient } from '@/lib/api';

export default function TrackInquiryPage() {
  const t = useTranslations('track');
  const [reference, setReference] = useState('');
  const [result, setResult] = useState<PublicInquiryStatusDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSearch = async (e: FormEvent) => {
    e.preventDefault();
    if (!reference.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await browserApiClient.getInquiryStatus(reference.trim());
      setResult(data);
    } catch {
      setError(t('notFound'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 space-y-6">
      <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('title')}</h1>
      <form onSubmit={onSearch} className="flex gap-3">
        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          placeholder={t('placeholder')}
          dir="ltr"
          className="flex-1 rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-4 py-2.5 text-sm font-mono"
        />
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#10243A]"
        >
          {t('button')}
        </button>
      </form>

      {error && <p className="text-sm text-red-600">{error}</p>}
      {result && (
        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2 text-sm">
          <p className="font-mono font-bold tabular-nums">{result.referenceNumber}</p>
          <p>{result.serviceType} · <strong>{result.status}</strong></p>
        </div>
      )}
    </div>
  );
}
