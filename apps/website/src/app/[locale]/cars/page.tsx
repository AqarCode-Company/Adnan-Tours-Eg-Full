import { getTranslations } from 'next-intl/server';
import { ServiceCategoryType, type CarDto } from '@adnan-tours/shared-types';
import { serverApiClient } from '@/lib/api';
import { InquiryForm } from '@/components/forms/InquiryForm';

export const dynamic = 'force-dynamic';

export default async function CarsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();
  const isRtl = locale === 'ar';

  let cars: CarDto[] = [];
  try {
    const res = await serverApiClient.getPublicCars(new URLSearchParams({ pageSize: '24' }));
    cars = res.items;
  } catch {
    cars = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('nav.cars')}</h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.carsBody')}</p>
      </header>

      {cars.length > 0 && (
        <div className="grid gap-6 md:grid-cols-3">
          {cars.map((car) => (
            <article key={car.id} className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2">
              <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
                {isRtl ? car.categoryNameAr : car.categoryNameEn} · {car.year}
              </p>
              <h2 className="text-lg font-semibold">{car.make} {car.model}</h2>
              <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
                {car.transmission} · {car.passengerCapacity} pax · {car.luggageCapacity} bags
              </p>
            </article>
          ))}
        </div>
      )}

      <InquiryForm defaultServiceType={ServiceCategoryType.CarRental} sourcePage={`/${locale}/cars`} />
    </div>
  );
}
