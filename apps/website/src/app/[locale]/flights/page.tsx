import { getTranslations } from 'next-intl/server';
import { FlightInquiryForm } from '@/components/forms/FlightInquiryForm';

export default async function FlightsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('sections.flightsTitle')}</h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.flightsBody')}</p>
      </header>
      <FlightInquiryForm sourcePage={`/${locale}/flights`} />
    </div>
  );
}
