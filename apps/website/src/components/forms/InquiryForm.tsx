'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useLocale, useTranslations } from 'next-intl';
import { inquirySchema, type InquiryFormInput } from '@adnan-tours/shared-schemas';
import type { ServiceCategoryType, InquirySubmissionResponse } from '@adnan-tours/shared-types';
import { browserApiClient, ApiClientError } from '@/lib/api';
import { trackEvent } from '@/lib/analytics';

interface InquiryFormProps {
  defaultServiceType: ServiceCategoryType;
  targetItemId?: string;
  defaultDestination?: string;
  sourcePage: string;
}

export function InquiryForm({
  defaultServiceType,
  targetItemId,
  defaultDestination,
  sourcePage,
}: InquiryFormProps) {
  const t = useTranslations('forms');
  const locale = useLocale();
  const [submitted, setSubmitted] = useState<InquirySubmissionResponse | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `web-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InquiryFormInput>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      countryCode: '+20',
      serviceType: defaultServiceType,
      targetItemId: targetItemId ?? null,
      destination: defaultDestination ?? '',
      adults: 2,
      children: 0,
      sourcePage,
      idempotencyKey,
    },
  });

  const onSubmit = async (values: InquiryFormInput) => {
    setServerError(null);
    trackEvent('inquiry_form_started', { serviceType: values.serviceType });
    try {
      const response = await browserApiClient.submitInquiry({
        ...values,
        checkInDateUtc: values.checkInDateUtc ? new Date(values.checkInDateUtc).toISOString() : null,
        checkOutDateUtc: values.checkOutDateUtc ? new Date(values.checkOutDateUtc).toISOString() : null,
      });
      setSubmitted(response);
      trackEvent('inquiry_form_completed', { serviceType: values.serviceType });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setServerError(err.problem.detail ?? err.problem.title);
      } else {
        setServerError(t('errorGeneric'));
      }
    }
  };

  if (submitted) {
    const waText =
      locale === 'ar'
        ? `مرحباً عدنان تورز، قمت بتقديم طلب برقم مرجعي ${submitted.referenceNumber}`
        : `Hello Adnan Tours, I submitted inquiry ${submitted.referenceNumber}.`;

    return (
      <div className="rounded-xl border border-[#4C8C8A]/40 bg-white dark:bg-[#10243A] p-6 space-y-4">
        <h3 className="text-lg font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('successTitle')}</h3>
        <p className="text-sm text-[#252B31]/80 dark:text-[#F7F4ED]/80">{t('successBody')}</p>
        <div className="rounded-lg bg-[#F7F4ED] dark:bg-[#0B1827] px-4 py-3 font-mono text-lg font-bold text-[#10243A] dark:text-[#D9C8A7] tabular-nums">
          {submitted.referenceNumber}
        </div>
        <a
          href={`https://wa.me/201114141014?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center rounded-lg bg-[#4C8C8A] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
        >
          {t('whatsappFollowup')}
        </a>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="rounded-xl border border-[#10243A]/10 dark:border-[#D9C8A7]/15 bg-white dark:bg-[#10243A] p-6 space-y-4"
    >
      {serverError && (
        <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
          {serverError}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-medium mb-1.5">{t('name')}</label>
          <input
            {...register('customerName')}
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          />
          {errors.customerName && <p className="mt-1 text-xs text-red-600">{errors.customerName.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('email')}</label>
          <input
            type="email"
            {...register('email')}
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('countryCode')}</label>
          <input
            {...register('countryCode')}
            dir="ltr"
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('phone')}</label>
          <input
            type="tel"
            {...register('phone')}
            dir="ltr"
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          />
          {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('destination')}</label>
          <input
            {...register('destination')}
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1.5">{t('adults')}</label>
            <input
              type="number"
              min={1}
              {...register('adults')}
              className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3 py-2.5 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5">{t('children')}</label>
            <input
              type="number"
              min={0}
              {...register('children')}
              className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3 py-2.5 text-sm tabular-nums"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium mb-1.5">{t('message')}</label>
        <textarea
          rows={3}
          {...register('message')}
          className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-3 text-sm font-semibold text-white dark:text-[#10243A] hover:opacity-90 disabled:opacity-50 transition-opacity"
      >
        {isSubmitting ? t('submitting') : t('submitInquiry')}
      </button>
    </form>
  );
}
