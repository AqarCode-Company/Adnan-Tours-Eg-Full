import Link from 'next/link';
import type { CarDto, DestinationDto, HotelDto, OfferDto, TripDto } from '@adnan-tours/shared-types';

export function DestinationCard({ item, locale }: { item: DestinationDto; locale: string }) {
  const isRtl = locale === 'ar';
  return (
    <article className="group overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] transition-transform duration-200 hover:-translate-y-1">
      {item.coverImageUrl && (
        <div className="aspect-[4/3] overflow-hidden bg-[#10243A]">
          <img
            src={item.coverImageUrl}
            alt={isRtl ? item.nameAr : item.nameEn}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="p-5 space-y-1.5">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">{isRtl ? item.countryAr : item.countryEn}</p>
        <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">{isRtl ? item.nameAr : item.nameEn}</h3>
        {(isRtl ? item.summaryAr : item.summaryEn) && (
          <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">{isRtl ? item.summaryAr : item.summaryEn}</p>
        )}
      </div>
    </article>
  );
}

export function HotelCard({ item, locale }: { item: HotelDto; locale: string }) {
  const isRtl = locale === 'ar';
  const cover = item.images[0]?.url;
  return (
    <Link
      href={`/${locale}/hotels/${item.slug}`}
      className="group overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] transition-colors hover:border-[#4C8C8A]"
    >
      {cover && (
        <div className="aspect-[4/3] overflow-hidden bg-[#10243A]">
          <img
            src={cover}
            alt={isRtl ? item.nameAr : item.nameEn}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="p-5 space-y-1.5">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
          {isRtl ? item.destinationNameAr : item.destinationNameEn}
          {item.verifiedStarRating ? ` · ${item.verifiedStarRating}★` : ''}
        </p>
        <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">{isRtl ? item.nameAr : item.nameEn}</h3>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">{isRtl ? item.descriptionAr : item.descriptionEn}</p>
      </div>
    </Link>
  );
}

export function TripCard({ item, locale }: { item: TripDto; locale: string }) {
  const isRtl = locale === 'ar';
  const cover = item.images[0]?.url;
  return (
    <Link
      href={`/${locale}/trips/${item.slug}`}
      className="group overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] transition-colors hover:border-[#4C8C8A]"
    >
      {cover && (
        <div className="aspect-[4/3] overflow-hidden bg-[#10243A]">
          <img
            src={cover}
            alt={isRtl ? item.nameAr : item.nameEn}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="p-5 space-y-1.5">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
          {isRtl ? item.destinationNameAr : item.destinationNameEn} · {item.durationDays}d
        </p>
        <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">{isRtl ? item.nameAr : item.nameEn}</h3>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">{isRtl ? item.shortDescriptionAr : item.shortDescriptionEn}</p>
      </div>
    </Link>
  );
}

export function CarCard({ item, locale }: { item: CarDto; locale: string }) {
  const isRtl = locale === 'ar';
  const cover = item.images[0]?.url;
  return (
    <Link
      href={`/${locale}/cars/${item.slug}`}
      className="group overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] transition-colors hover:border-[#4C8C8A]"
    >
      {cover && (
        <div className="aspect-[4/3] overflow-hidden bg-[#10243A]">
          <img
            src={cover}
            alt={`${item.make} ${item.model}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </div>
      )}
      <div className="p-5 space-y-1.5">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
          {isRtl ? item.categoryNameAr : item.categoryNameEn} · {item.year}
        </p>
        <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
          {item.make} {item.model}
        </h3>
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
          {item.transmission} · {item.passengerCapacity} pax · {item.luggageCapacity} bags
        </p>
      </div>
    </Link>
  );
}

export function OfferCard({ item, locale }: { item: OfferDto; locale: string }) {
  const isRtl = locale === 'ar';
  return (
    <article className="overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A]">
      {item.bannerImageUrl && (
        <div className="aspect-[16/9] overflow-hidden bg-[#10243A]">
          <img
            src={item.bannerImageUrl}
            alt={isRtl ? item.titleAr : item.titleEn}
            referrerPolicy="no-referrer"
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )}
      <div className="p-5 space-y-2">
        <p className="text-xs text-[#4C8C8A] tabular-nums">
          {new Date(item.startsAtUtc).toLocaleDateString()} – {new Date(item.endsAtUtc).toLocaleDateString()}
        </p>
        <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
          {isRtl ? item.titleAr : item.titleEn}
        </h3>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">
          {isRtl ? item.descriptionAr : item.descriptionEn}
        </p>
      </div>
    </article>
  );
}
