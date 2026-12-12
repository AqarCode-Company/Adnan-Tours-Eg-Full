import { notFound } from 'next/navigation';
import { ServiceCategoryType } from '@adnan-tours/shared-types';
import { getTripBySlug } from '@/lib/fetch-strategy';
import { InquiryForm } from '@/components/forms/InquiryForm';

// ISR: pre-rendered via generateStaticParams, refreshed in the background.
export const revalidate = 3600;

export async function generateStaticParams() {
  // Best-effort: if the API is unreachable at build time, fall back to on-demand rendering.
  const { getTrips } = await import('@/lib/fetch-strategy');
  const trips = await getTrips();
  return trips.map((trip) => ({ slug: trip.slug }));
}

export default async function TripDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isRtl = locale === 'ar';

  const trip = await getTripBySlug(slug);
  if (!trip) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-2">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
          {isRtl ? trip.destinationNameAr : trip.destinationNameEn} · {trip.durationDays}d
        </p>
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {isRtl ? trip.nameAr : trip.nameEn}
        </h1>
      </div>

      <p className="text-base leading-relaxed">{isRtl ? trip.fullDescriptionAr : trip.fullDescriptionEn}</p>

      {trip.itinerary.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold">{isRtl ? 'البرنامج اليومي' : 'Itinerary'}</h2>
          <div className="space-y-3">
            {trip.itinerary.map((day) => (
              <div key={day.dayNumber} className="rounded-xl border border-[#10243A]/10 dark:border-white/10 p-4">
                <h3 className="font-semibold">
                  {day.dayNumber}. {isRtl ? day.titleAr : day.titleEn}
                </h3>
                <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] mt-1">
                  {isRtl ? day.descriptionAr : day.descriptionEn}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      <InquiryForm
        defaultServiceType={ServiceCategoryType.Trip}
        targetItemId={trip.id}
        defaultDestination={isRtl ? trip.nameAr : trip.nameEn}
        sourcePage={`/${locale}/trips/${slug}`}
      />
    </div>
  );
}
