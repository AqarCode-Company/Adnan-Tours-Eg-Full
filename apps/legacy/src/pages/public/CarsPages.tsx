import React, { useEffect, useState } from 'react';
import { Briefcase, Car, Fuel, Settings2, Users } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { AppLink } from '../../lib/router';
import type { CarItem } from '../../lib/types';
import { Breadcrumbs, EmptyState, InquiryForm } from '../../components/InquiryWidgets';
import { InteractiveCard, PageHeroBanner, RevealSection, StaggerGrid, StaggerItem } from '../../components/MotionPrimitives';
import { DetailSkeleton, SelectField } from '../../components/FormControls';

export function CarsListPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';

  const [transmission, setTransmission] = useState('');
  const [minSeats, setMinSeats] = useState('');
  const [items, setItems] = useState<CarItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (transmission) params.set('transmission', transmission);
    if (minSeats) params.set('minSeats', minSeats);
    fetch(`/api/v1/public/cars?${params.toString()}`)
      .then((r) => r.json())
      .then((res) => {
        if (active) setItems(res.items ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [transmission, minSeats]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'تأجير السيارات' : 'Car Rental' },
        ]}
      />

      <PageHeroBanner
        eyebrow={isAr ? 'الأسطول والتنقلات' : 'Mobility & Fleet'}
        title={isAr ? 'تأجير السيارات والتنقلات' : 'Car Rental & Private Transfers'}
        description={
          isAr
            ? 'استفسر عن توافر السيارات للاستخدام اليومي أو انتقالات المطار والسفر بين المحافظات.'
            : 'Inquire for daily self-drive rentals, chauffeur services, or airport transfers verified directly by our Cairo desk.'
        }
        imageSrc="/src/assets/images/car_executive_sedan_1797077133703.jpg"
        imageAlt={isAr ? 'تأجير السيارات — عدنان تورز' : 'Car Rental — Adnan Tours'}
        actions={
          <div className="flex flex-wrap gap-2.5 text-[#252b31] dark:text-[#f7f4ed]">
            <SelectField
              value={transmission}
              onChange={setTransmission}
              className="min-w-[170px]"
              triggerClassName="!bg-white/95 dark:!bg-[#0b1827]/95"
              options={[
                { value: '', label: isAr ? 'كل نواقل الحركة' : 'All Transmissions' },
                { value: 'Automatic', label: isAr ? 'أوتوماتيك' : 'Automatic' },
                { value: 'Manual', label: isAr ? 'يدوي' : 'Manual' },
              ]}
            />
            <SelectField
              value={minSeats}
              onChange={setMinSeats}
              className="min-w-[155px]"
              triggerClassName="!bg-white/95 dark:!bg-[#0b1827]/95"
              options={[
                { value: '', label: isAr ? 'أي عدد ركاب' : 'Any Seats' },
                { value: '4', label: `4+ ${isAr ? 'ركاب' : 'Seats'}` },
                { value: '7', label: `7+ ${isAr ? 'ركاب' : 'Seats'}` },
              ]}
            />
          </div>
        }
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 rounded-2xl bg-white/60 dark:bg-[#10243a]/60 animate-pulse border border-[#10243a]/10" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6">
            <EmptyState
              title={isAr ? 'اطلب سيارة أو انتقال خاص لموعدك' : 'Request a Vehicle or Private Transfer'}
              description={
                isAr
                  ? 'لم يتم نشر مركبات مطابقة حالياً. حدد الفئة المطلوبة ومكان الاستلام وسنؤكد لك التوافر الفعلي.'
                  : 'No published fleet vehicles match this filter yet. Submit your pickup location and vehicle preference for a live quote.'
              }
            />
          </div>
          <div className="lg:col-span-6">
            <InquiryForm
              defaultServiceType="Car"
              sourcePage="/cars"
              title={isAr ? 'طلب حجز سيارة أو انتقال مطار' : 'Request Vehicle Availability'}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((c) => (
              <StaggerItem key={c.id}>
                <InteractiveCard>
                  <AppLink
                    to={`/cars/${c.slug}`}
                    className="group adnan-card bg-white dark:bg-[#10243a] p-3 flex flex-col"
                  >
                    <div className="aspect-[16/10] rounded-xl bg-[#10243a]/10 overflow-hidden">
                      <img
                        src={c.images[0] || '/src/assets/images/car_executive_sedan_1797077133703.jpg'}
                        alt={`${c.make} ${c.model}`}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-2.5 pt-4 flex-1 flex flex-col">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#4c8c8a]">
                        <span>{isAr ? c.categoryNameAr : c.categoryNameEn}</span>
                        <span className="tabular-nums">{c.year}</span>
                      </div>
                      <h2 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1.5 mb-3">
                        {c.make} {c.model}
                      </h2>
                      <div className="grid grid-cols-2 gap-2 text-xs text-[#5a636c] dark:text-[#b5c0cc] flex-1">
                        <span className="inline-flex items-center gap-1.5">
                          <Settings2 className="w-3.5 h-3.5 text-[#4c8c8a]" />
                          {c.transmission}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Users className="w-3.5 h-3.5 text-[#4c8c8a]" />
                          {c.passengerCapacity} {isAr ? 'ركاب' : 'Seats'}
                        </span>
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Briefcase className="w-3.5 h-3.5 text-[#4c8c8a]" />
                          {c.luggageCapacity} {isAr ? 'حقائب' : 'Bags'}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <Fuel className="w-3.5 h-3.5 text-[#4c8c8a]" />
                          {isAr ? c.fuelTypeAr : c.fuelTypeEn}
                        </span>
                      </div>
                      <div className="mt-4 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs font-bold">
                        <span className="tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
                          {c.dailyPrice
                            ? `${c.dailyPrice.toLocaleString()} ${c.currencyCode ?? 'EGP'} / ${isAr ? 'يوم' : 'day'}`
                            : isAr
                              ? 'السعر عند الطلب'
                              : 'Upon Request'}
                        </span>
                        <span className="text-[#4c8c8a]">{isAr ? 'عرض التفاصيل' : 'Details'}</span>
                      </div>
                    </div>
                  </AppLink>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="max-w-3xl">
            <InquiryForm
              defaultServiceType="Car"
              sourcePage="/cars"
              title={isAr ? 'طلب سيارة بمواصفات خاصة' : 'Request Specific Vehicle'}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function CarDetailPage({ slug }: { slug: string }) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [car, setCar] = useState<CarItem | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/public/cars/${encodeURIComponent(slug)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((d: CarItem) => {
        if (active) setCar(d);
      })
      .catch(() => {
        if (active) setNotFound(true);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (notFound) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <EmptyState
          title={isAr ? 'السيارة غير متاحة' : 'Vehicle Not Found'}
          description={isAr ? 'ربما تم أرشفة هذه المركبة.' : 'This vehicle may have been archived.'}
          actionLabel={isAr ? 'العودة إلى السيارات' : 'Back to Car Rental'}
          actionTo="/cars"
        />
      </div>
    );
  }

  if (!car) {
    return <DetailSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'تأجير السيارات' : 'Car Rental', to: '/cars' },
          { label: `${car.make} ${car.model} (${car.year})` },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <RevealSection className="lg:col-span-7 space-y-6">
          <div className="aspect-[16/10] rounded-2xl bg-[#10243a]/10 overflow-hidden border border-[#10243a]/12 dark:border-[#d9c8a7]/15 shadow-lg">
            <img
              src={car.images[0] || '/src/assets/images/car_executive_sedan_1797077133703.jpg'}
              alt={`${car.make} ${car.model}`}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="text-xs font-bold text-[#4c8c8a] mb-1">
              {isAr ? car.categoryNameAr : car.categoryNameEn} · {car.year}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {car.make} {car.model}
            </h1>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
              <div className="rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white dark:bg-[#10243a] p-3.5 text-xs">
                <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'ناقل الحركة' : 'Transmission'}</div>
                <div className="font-bold mt-1">{car.transmission}</div>
              </div>
              <div className="rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white dark:bg-[#10243a] p-3.5 text-xs">
                <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الركاب' : 'Passengers'}</div>
                <div className="font-bold mt-1 tabular-nums">{car.passengerCapacity}</div>
              </div>
              <div className="rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white dark:bg-[#10243a] p-3.5 text-xs">
                <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الحقائب' : 'Luggage'}</div>
                <div className="font-bold mt-1 tabular-nums">{car.luggageCapacity}</div>
              </div>
              <div className="rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white dark:bg-[#10243a] p-3.5 text-xs">
                <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الوقود' : 'Fuel'}</div>
                <div className="font-bold mt-1">{isAr ? car.fuelTypeAr : car.fuelTypeEn}</div>
              </div>
            </div>
          </div>

          {(car.rentalConditionsAr || car.rentalConditionsEn) && (
            <div className="border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 pt-5">
              <h2 className="text-base font-bold mb-2">{isAr ? 'شروط الإيجار' : 'Rental Conditions'}</h2>
              <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] whitespace-pre-line">
                {isAr ? car.rentalConditionsAr : car.rentalConditionsEn}
              </p>
            </div>
          )}
        </RevealSection>

        <RevealSection delay={0.1} className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#10243a]/12 dark:border-[#d9c8a7]/20 bg-[#10243a] text-[#f7f4ed] p-5 shadow-md">
            <div className="text-xs font-semibold text-[#d9c8a7] flex items-center gap-2">
              <Car className="w-4 h-4" />
              <span>{isAr ? 'التكلفة اليومية' : 'Daily Rate'}</span>
            </div>
            <div className="text-2xl font-bold tabular-nums mt-1">
              {car.dailyPrice
                ? `${car.dailyPrice.toLocaleString()} ${car.currencyCode ?? 'EGP'} / ${isAr ? 'يوم' : 'day'}`
                : isAr
                  ? 'التسعير عند تحديد المدة'
                  : 'Rate Upon Duration'}
            </div>
          </div>

          <InquiryForm
            defaultServiceType="Car"
            defaultDestination={`${car.make} ${car.model} (${car.year})`}
            sourcePage={`/cars/${car.slug}`}
            title={isAr ? 'طلب حجز هذه السيارة' : 'Request This Vehicle'}
          />
        </RevealSection>
      </div>
    </div>
  );
}
