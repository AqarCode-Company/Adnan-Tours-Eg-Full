import { notFound } from 'next/navigation';
import { ServiceCategoryType } from '@adnan-tours/shared-types';
import { getHotelBySlug, getHotels } from '@/lib/fetch-strategy';
import { InquiryForm } from '@/components/forms/InquiryForm';

// ISR: pre-rendered via generateStaticParams, refreshed in the background.
export const revalidate = 3600;

export async function generateStaticParams() {
  // Best-effort: if the API is unreachable at build time, fall back to on-demand rendering.
  const hotels = await getHotels();
  return hotels.map((hotel) => ({ slug: hotel.slug }));
}

export default async function HotelDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isRtl = locale === 'ar';

  const hotel = await getHotelBySlug(slug);
  if (!hotel) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div className="space-y-3">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
          {isRtl ? hotel.destinationNameAr : hotel.destinationNameEn}
          {hotel.verifiedStarRating ? ` · ${hotel.verifiedStarRating}★` : ''}
        </p>
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {isRtl ? hotel.nameAr : hotel.nameEn}
        </h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{isRtl ? hotel.addressAr : hotel.addressEn}</p>
      </div>

      <p className="text-base leading-relaxed">{isRtl ? hotel.descriptionAr : hotel.descriptionEn}</p>

      {hotel.amenities.length > 0 && (
        <div className="flex flex-wrap gap-3 text-sm text-[#5A636C] dark:text-[#B5C0CC]">
          {hotel.amenities.map((a, idx) => (
            <span key={idx}>{isRtl ? a.nameAr : a.nameEn}</span>
          ))}
        </div>
      )}

      <InquiryForm
        defaultServiceType={ServiceCategoryType.Hotel}
        targetItemId={hotel.id}
        defaultDestination={isRtl ? hotel.nameAr : hotel.nameEn}
        sourcePage={`/${locale}/hotels/${slug}`}
      />
    </div>
  );
}
