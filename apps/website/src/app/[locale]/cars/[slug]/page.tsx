import { notFound } from 'next/navigation';
import { ServiceCategoryType } from '@adnan-tours/shared-types';
import { getCarBySlug, getCars } from '@/lib/fetch-strategy';
import { InquiryForm } from '@/components/forms/InquiryForm';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ImageGallery } from '@/components/ui/ImageGallery';

// ISR: pre-rendered via generateStaticParams, refreshed in the background.
export const revalidate = 3600;

export async function generateStaticParams() {
  // Best-effort: if the API is unreachable at build time, fall back to on-demand rendering.
  const cars = await getCars();
  return cars.map((car) => ({ slug: car.slug }));
}

export default async function CarDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const isRtl = locale === 'ar';

  const car = await getCarBySlug(slug);
  if (!car) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <Breadcrumbs
        items={[
          { label: isRtl ? 'الرئيسية' : 'Home', href: `/${locale}` },
          { label: isRtl ? 'تأجير السيارات' : 'Car Rental', href: `/${locale}/cars` },
          { label: `${car.make} ${car.model}` },
        ]}
      />

      <div className="space-y-2">
        <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
          {isRtl ? car.categoryNameAr : car.categoryNameEn} · {car.year} · {car.transmission}
        </p>
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {car.make} {car.model}
        </h1>
      </div>

      <ImageGallery
        images={car.images.map((img) => ({
          url: img.url,
          altText: isRtl ? img.altTextAr : img.altTextEn,
        }))}
        fallbackTitle={`${car.make} ${car.model}`}
      />

      <div className="grid gap-4 sm:grid-cols-3 rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-5 text-sm">
        <div>
          <p className="text-xs text-[#5A636C]">{isRtl ? 'الركاب' : 'Passengers'}</p>
          <p className="font-semibold tabular-nums">{car.passengerCapacity}</p>
        </div>
        <div>
          <p className="text-xs text-[#5A636C]">{isRtl ? 'الأمتعة' : 'Luggage'}</p>
          <p className="font-semibold tabular-nums">{car.luggageCapacity}</p>
        </div>
        <div>
          <p className="text-xs text-[#5A636C]">{isRtl ? 'الوقود' : 'Fuel'}</p>
          <p className="font-semibold">{isRtl ? car.fuelTypeAr : car.fuelTypeEn}</p>
        </div>
      </div>

      {(isRtl ? car.rentalConditionsAr : car.rentalConditionsEn) && (
        <p className="text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">
          {isRtl ? car.rentalConditionsAr : car.rentalConditionsEn}
        </p>
      )}

      <InquiryForm
        defaultServiceType={ServiceCategoryType.CarRental}
        targetItemId={car.id}
        defaultDestination={`${car.make} ${car.model} (${car.year})`}
        sourcePage={`/${locale}/cars/${slug}`}
      />
    </div>
  );
}
