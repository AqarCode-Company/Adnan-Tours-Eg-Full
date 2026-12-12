'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { flightInquirySchema, type FlightInquiryFormInput } from '@adnan-tours/shared-schemas';
import { CabinClass, FlightTripType, type InquirySubmissionResponse } from '@adnan-tours/shared-types';
import { browserApiClient, ApiClientError } from '@/lib/api';

export function FlightInquiryForm({ sourcePage }: { sourcePage: string }) {
  const t = useTranslations('forms');
  const [submitted, setSubmitted] = useState<InquirySubmissionResponse | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [idempotencyKey] = useState(() =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `flt-${Date.now()}-${Math.random().toString(36).slice(2)}`,
  );

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FlightInquiryFormInput>({
    resolver: zodResolver(flightInquirySchema),
    defaultValues: {
      countryCode: '+20',
      tripType: FlightTripType.RoundTrip,
      cabinClass: CabinClass.Economy,
      adults: 1,
      children: 0,
      infants: 0,
      sourcePage,
      idempotencyKey,
    },
  });

  const tripType = watch('tripType');

  const onSubmit = async (values: FlightInquiryFormInput) => {
    setServerError(null);
    try {
      const response = await browserApiClient.submitFlightInquiry({
        ...values,
        departureDateUtc: new Date(values.departureDateUtc).toISOString(),
        returnDateUtc: values.returnDateUtc ? new Date(values.returnDateUtc).toISOString() : null,
      });
      setSubmitted(response);
    } catch (err) {
      setServerError(err instanceof ApiClientError ? err.problem.detail ?? err.problem.title : t('errorGeneric'));
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-[#4C8C8A]/40 bg-white dark:bg-[#10243A] p-6 space-y-3">
        <h3 className="text-lg font-bold">{t('successTitle')}</h3>
        <p className="text-sm text-[#252B31]/80 dark:text-[#F7F4ED]/80">{t('successBody')}</p>
        <p className="font-mono text-lg font-bold tabular-nums">{submitted.referenceNumber}</p>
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
          <label className="block text-xs font-medium mb-1.5">{t('tripType')}</label>
          <select
            {...register('tripType')}
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          >
            <option value={FlightTripType.RoundTrip}>{t('roundTrip')}</option>
            <option value={FlightTripType.OneWay}>{t('oneWay')}</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">{t('cabinClass')}</label>
          <select
            {...register('cabinClass')}
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
          >
            <option value={CabinClass.Economy}>Economy</option>
            <option value={CabinClass.PremiumEconomy}>Premium Economy</option>
            <option value={CabinClass.Business}>Business</option>
            <option value={CabinClass.First}>First</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('origin')}</label>
          <input {...register('origin')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
          {errors.origin && <p className="mt-1 text-xs text-red-600">{errors.origin.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('destination')}</label>
          <input {...register('destination')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
          {errors.destination && <p className="mt-1 text-xs text-red-600">{errors.destination.message}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('departureDate')}</label>
          <input type="date" {...register('departureDateUtc')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
        </div>

        {tripType === FlightTripType.RoundTrip && (
          <div>
            <label className="block text-xs font-medium mb-1.5">{t('returnDate')}</label>
            <input type="date" {...register('returnDateUtc')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium mb-1.5">{t('name')}</label>
          <input {...register('customerName')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">{t('phone')}</label>
          <input type="tel" dir="ltr" {...register('phone')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-medium mb-1.5">{t('email')}</label>
          <input type="email" {...register('email')} className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm" />
        </div>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-3 text-sm font-semibold text-white dark:text-[#10243A]"
      >
        {isSubmitting ? t('submitting') : t('submitInquiry')}
      </button>
    </form>
  );
}
