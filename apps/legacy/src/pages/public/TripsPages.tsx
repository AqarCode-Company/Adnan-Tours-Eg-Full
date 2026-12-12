import React, { useEffect, useState } from 'react';
import { Check, Clock, MapPin, Search, X } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { AppLink, useRouter } from '../../lib/router';
import type { TripItem } from '../../lib/types';
import { Breadcrumbs, EmptyState, InquiryForm } from '../../components/InquiryWidgets';
import { InteractiveCard, PageHeroBanner, RevealSection, StaggerGrid, StaggerItem } from '../../components/MotionPrimitives';
import { DetailSkeleton, SelectField } from '../../components/FormControls';

export function TripsListPage() {
  const { locale } = useApp();
  const { searchParams } = useRouter();
  const isAr = locale === 'ar';

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [maxDays, setMaxDays] = useState('');
  const [items, setItems] = useState<TripItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (maxDays) params.set('maxDays', maxDays);
    fetch(`/api/v1/public/trips?${params.toString()}`)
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
  }, [q, maxDays]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'الرحلات والبرامج' : 'Trips & Tours' },
        ]}
      />

      <PageHeroBanner
        eyebrow={isAr ? 'برامج سياحية منظمة' : 'Curated Itineraries'}
        title={isAr ? 'الرحلات والبرامج السياحية' : 'Trips & Guided Tours'}
        description={
          isAr
            ? 'رحلات ثقافية وشاطئية ومخصصة داخل مصر وخارجها مع تأكيد التوافر الفعلي قبل الحجز.'
            : 'Guided day tours and multi-day itineraries coordinated directly by our Cairo travel desk.'
        }
        imageSrc="/src/assets/images/trip_desert_oasis_1797077134424.jpg"
        imageAlt={isAr ? 'الرحلات والبرامج السياحية — عدنان تورز' : 'Trips & Guided Tours — Adnan Tours'}
        actions={
          <div className="flex flex-wrap gap-2.5 text-[#252b31] dark:text-[#f7f4ed]">
            <div className="relative">
              <Search className="w-4 h-4 absolute top-3 start-3 text-[#5a636c]" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={isAr ? 'ابحث عن وجهة أو برنامج...' : 'Search trip or destination...'}
                className="ps-9 pe-3.5 py-2.5 rounded-xl text-sm bg-white/95 dark:bg-[#0b1827]/95 border border-[#10243a]/15 dark:border-[#d9c8a7]/25"
              />
            </div>
            <SelectField
              value={maxDays}
              onChange={setMaxDays}
              className="min-w-[165px]"
              triggerClassName="!bg-white/95 dark:!bg-[#0b1827]/95"
              options={[
                { value: '', label: isAr ? 'كل المدد' : 'Any duration' },
                { value: '1', label: isAr ? 'رحلة يوم واحد' : '1 Day' },
                { value: '4', label: isAr ? 'حتى 4 أيام' : 'Up to 4 days' },
                { value: '7', label: isAr ? 'حتى 7 أيام' : 'Up to 7 days' },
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
              title={isAr ? 'خطط رحلتك الخاصة معنا' : 'Request a Tailor-Made Tour'}
              description={
                isAr
                  ? 'لا توجد برامج جماعية منشورة حالياً تطابق بحثك. يمكنك إرسال طلب برنامج خاص بالمزارات والمدة التي تناسبك.'
                  : 'No published packages match right now. Send your preferred destinations, duration, and group size for a custom tour quote.'
              }
            />
          </div>
          <div className="lg:col-span-6">
            <InquiryForm
              defaultServiceType="Trip"
              defaultDestination={q}
              sourcePage="/trips"
              title={isAr ? 'طلب تنظيم رحلة أو برنامج سياحي' : 'Request Custom Tour Quote'}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((t) => (
              <StaggerItem key={t.id}>
                <InteractiveCard>
                  <AppLink
                    to={`/trips/${t.slug}`}
                    className="group adnan-card bg-white dark:bg-[#10243a] p-3 flex flex-col"
                  >
                    <div className="aspect-[16/10] rounded-xl bg-[#10243a]/10 overflow-hidden">
                      <img
                        src={t.images[0] || '/src/assets/images/trip_desert_oasis_1797077134424.jpg'}
                        alt={isAr ? t.nameAr : t.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-2.5 pt-4 flex-1 flex flex-col">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#4c8c8a]">
                        <span>{isAr ? t.destinationNameAr : t.destinationNameEn}</span>
                        <span className="tabular-nums">
                          {t.durationDays} {isAr ? 'أيام' : t.durationDays === 1 ? 'Day' : 'Days'}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1.5 mb-2">
                        {isAr ? t.nameAr : t.nameEn}
                      </h2>
                      <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] line-clamp-2 flex-1">
                        {isAr ? t.shortDescriptionAr : t.shortDescriptionEn}
                      </p>
                      <div className="mt-4 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs font-bold">
                        <span className="tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
                          {t.price
                            ? `${t.price.toLocaleString()} ${t.currencyCode ?? 'EGP'}`
                            : isAr
                              ? 'التسعير حسب الطلب'
                              : 'Quote on Request'}
                        </span>
                        <span className="text-[#4c8c8a]">{isAr ? 'عرض البرنامج' : 'View Itinerary'}</span>
                      </div>
                    </div>
                  </AppLink>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="max-w-3xl">
            <InquiryForm
              defaultServiceType="Trip"
              defaultDestination={q}
              sourcePage="/trips"
              title={isAr ? 'اطلب برنامج رحلة مخصص' : 'Request Custom Tour Package'}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function TripDetailPage({ slug }: { slug: string }) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [trip, setTrip] = useState<TripItem | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/public/trips/${encodeURIComponent(slug)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((d: TripItem) => {
        if (active) setTrip(d);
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
          title={isAr ? 'البرنامج غير متاح' : 'Trip Not Found'}
          description={isAr ? 'ربما تم أرشفة هذا البرنامج.' : 'This tour may have been archived.'}
          actionLabel={isAr ? 'العودة إلى الرحلات' : 'Back to Trips'}
          actionTo="/trips"
        />
      </div>
    );
  }

  if (!trip) {
    return <DetailSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'الرحلات' : 'Trips', to: '/trips' },
          { label: isAr ? trip.nameAr : trip.nameEn },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <RevealSection className="lg:col-span-7 space-y-6">
          <div className="aspect-[16/10] rounded-2xl bg-[#10243a]/10 overflow-hidden border border-[#10243a]/12 dark:border-[#d9c8a7]/15 shadow-lg">
            <img
              src={trip.images[0] || '/src/assets/images/trip_desert_oasis_1797077134424.jpg'}
              alt={isAr ? trip.nameAr : trip.nameEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-[#4c8c8a] mb-2">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {isAr ? trip.destinationNameAr : trip.destinationNameEn}
              </span>
              <span className="inline-flex items-center gap-1 tabular-nums">
                <Clock className="w-3.5 h-3.5" />
                {trip.durationDays} {isAr ? 'أيام' : trip.durationDays === 1 ? 'Day' : 'Days'}
              </span>
              <span>
                {isAr ? 'الانطلاق من:' : 'Departure:'} {isAr ? trip.departureLocationAr : trip.departureLocationEn}
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {isAr ? trip.nameAr : trip.nameEn}
            </h1>

            <p className="text-sm leading-relaxed text-[#5a636c] dark:text-[#b5c0cc] mt-4 whitespace-pre-line">
              {isAr ? trip.fullDescriptionAr : trip.fullDescriptionEn}
            </p>
          </div>

          {trip.itinerary.length > 0 && (
            <div className="border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 pt-5 space-y-3">
              <h2 className="text-base font-bold">{isAr ? 'برنامج الرحلة اليومي' : 'Itinerary'}</h2>
              {trip.itinerary.map((day, idx) => (
                <div key={idx} className="rounded-xl border border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white dark:bg-[#10243a] p-4">
                  <div className="text-xs font-bold text-[#4c8c8a] mb-1">
                    {isAr ? `اليوم ${day.day ?? idx + 1}` : `Day ${day.day ?? idx + 1}`} —{' '}
                    {isAr ? day.titleAr || day.titleEn : day.titleEn || day.titleAr}
                  </div>
                  <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc]">
                    {isAr ? day.detailsAr || day.detailsEn : day.detailsEn || day.detailsAr}
                  </p>
                </div>
              ))}
            </div>
          )}

          {(trip.inclusions.length > 0 || trip.exclusions.length > 0) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 pt-5">
              {trip.inclusions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold mb-2.5">{isAr ? 'يشمل البرنامج' : 'Included'}</h3>
                  <ul className="space-y-2 text-xs text-[#5a636c] dark:text-[#b5c0cc]">
                    {trip.inclusions.map((inc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#4c8c8a] shrink-0" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {trip.exclusions.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold mb-2.5">{isAr ? 'لا يشمل البرنامج' : 'Not Included'}</h3>
                  <ul className="space-y-2 text-xs text-[#5a636c] dark:text-[#b5c0cc]">
                    {trip.exclusions.map((exc, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <X className="w-4 h-4 text-red-500 shrink-0" />
                        <span>{exc}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </RevealSection>

        <RevealSection delay={0.1} className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#10243a]/12 dark:border-[#d9c8a7]/20 bg-[#10243a] text-[#f7f4ed] p-5 shadow-md">
            <div className="text-xs font-semibold text-[#d9c8a7]">
              {isAr ? 'التكلفة المعلنة' : 'Program Pricing'}
            </div>
            <div className="text-2xl font-bold tabular-nums mt-1">
              {trip.price
                ? `${trip.price.toLocaleString()} ${trip.currencyCode ?? 'EGP'}`
                : isAr
                  ? 'التسعير حسب عدد الأفراد والتاريخ'
                  : 'Quoted Based on Dates & Group Size'}
            </div>
          </div>

          <InquiryForm
            defaultServiceType="Trip"
            defaultDestination={isAr ? trip.nameAr : trip.nameEn}
            sourcePage={`/trips/${trip.slug}`}
            title={isAr ? 'احجز استفساراً لهذا البرنامج' : 'Request This Trip'}
          />
        </RevealSection>
      </div>
    </div>
  );
}
