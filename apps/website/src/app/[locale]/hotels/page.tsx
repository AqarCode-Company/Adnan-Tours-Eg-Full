import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import { ServiceCategoryType, type HotelDto } from '@adnan-tours/shared-types';
import { serverApiClient } from '@/lib/api';
import { InquiryForm } from '@/components/forms/InquiryForm';

export const dynamic = 'force-dynamic';

export default async function HotelsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();
  const isRtl = locale === 'ar';

  let hotels: HotelDto[] = [];
  try {
    const res = await serverApiClient.getPublicHotels(new URLSearchParams({ pageSize: '24' }));
    hotels = res.items;
  } catch {
    hotels = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('nav.hotels')}</h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.hotelsEmpty')}</p>
      </header>

      {hotels.length > 0 && (
        <div className="grid gap-6 md:grid-cols-3">
          {hotels.map((hotel) => (
            <Link
              key={hotel.id}
              href={`/${locale}/hotels/${hotel.slug}`}
              className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2 hover:border-[#4C8C8A] transition-colors"
            >
              <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                {isRtl ? hotel.destinationNameAr : hotel.destinationNameEn}
                {hotel.verifiedStarRating ? ` · ${hotel.verifiedStarRating}★` : ''}
              </p>
              <h2 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                {isRtl ? hotel.nameAr : hotel.nameEn}
              </h2>
              <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">
                {isRtl ? hotel.descriptionAr : hotel.descriptionEn}
              </p>
            </Link>
          ))}
        </div>
      )}

      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('nav.bookCta')}</h2>
        <InquiryForm defaultServiceType={ServiceCategoryType.Hotel} sourcePage={`/${locale}/hotels`} />
      </section>
    </div>
  );
}
