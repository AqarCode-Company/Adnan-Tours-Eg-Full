import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ServiceCategoryType, type TripDto } from '@adnan-tours/shared-types';
import { serverApiClient } from '@/lib/api';
import { InquiryForm } from '@/components/forms/InquiryForm';

export const dynamic = 'force-dynamic';

export default async function TripsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();
  const isRtl = locale === 'ar';

  let trips: TripDto[] = [];
  try {
    const res = await serverApiClient.getPublicTrips(new URLSearchParams({ pageSize: '24' }));
    trips = res.items;
  } catch {
    trips = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('nav.trips')}</h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.tripsEmpty')}</p>
      </header>

      {trips.length > 0 && (
        <div className="grid gap-6 md:grid-cols-3">
          {trips.map((trip) => (
            <Link
              key={trip.id}
              href={`/${locale}/trips/${trip.slug}`}
              className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2 hover:border-[#4C8C8A]"
            >
              <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
                {isRtl ? trip.destinationNameAr : trip.destinationNameEn} · {trip.durationDays}d
              </p>
              <h2 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                {isRtl ? trip.nameAr : trip.nameEn}
              </h2>
              <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">
                {isRtl ? trip.shortDescriptionAr : trip.shortDescriptionEn}
              </p>
            </Link>
          ))}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('nav.bookCta')}</h2>
        <InquiryForm defaultServiceType={ServiceCategoryType.Trip} sourcePage={`/${locale}/trips`} />
      </section>
    </div>
  );
}
