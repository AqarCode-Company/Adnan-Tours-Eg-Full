import React, { useEffect, useState } from 'react';
import { Check, MapPin, Search, Star } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { AppLink, useRouter } from '../../lib/router';
import type { HotelItem } from '../../lib/types';
import { Breadcrumbs, EmptyState, InquiryForm } from '../../components/InquiryWidgets';
import { InteractiveCard, PageHeroBanner, RevealSection, StaggerGrid, StaggerItem } from '../../components/MotionPrimitives';
import { DetailSkeleton } from '../../components/FormControls';

export function HotelsListPage() {
  const { locale } = useApp();
  const { searchParams } = useRouter();
  const isAr = locale === 'ar';

  const [q, setQ] = useState(searchParams.get('q') ?? '');
  const [destination, setDestination] = useState(searchParams.get('destination') ?? '');
  const [checkIn] = useState(searchParams.get('checkIn') ?? '');
  const [checkOut] = useState(searchParams.get('checkOut') ?? '');
  const [items, setItems] = useState<HotelItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (destination.trim()) params.set('destination', destination.trim());
    fetch(`/api/v1/public/hotels?${params.toString()}`)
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
  }, [q, destination]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'الفنادق' : 'Hotels' },
        ]}
      />

      <PageHeroBanner
        eyebrow={isAr ? 'الإقامة الفندقية المعتمدة' : 'Hospitality Directory'}
        title={isAr ? 'الفنادق والمنتجعات' : 'Hotels & Resorts'}
        description={
          isAr
            ? 'استعرض الفنادق المنشورة لدينا أو أرسل طلب إقامة مخصص وسيتولى مستشارو المعادي توفير أفضل الغرف والأسعار المؤكدة.'
            : 'Browse verified published properties or submit your preferred destination and dates for a confirmed room quote.'
        }
        imageSrc="/src/assets/images/hotel_luxury_suite_1797077133870.jpg"
        imageAlt={isAr ? 'الفنادق والمنتجعات — عدنان تورز' : 'Hotels & Resorts — Adnan Tours'}
        actions={
          <div className="flex flex-wrap gap-2.5 text-[#252b31] dark:text-[#f7f4ed]">
            <div className="relative">
              <Search className="w-4 h-4 absolute top-3 start-3 text-[#5a636c]" />
              <input
                type="text"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={isAr ? 'ابحث باسم الفندق أو المدينة...' : 'Search hotel or city...'}
                className="ps-9 pe-3.5 py-2.5 rounded-xl text-sm bg-white/95 dark:bg-[#0b1827]/95 border border-[#10243a]/15 dark:border-[#d9c8a7]/25"
              />
            </div>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={isAr ? 'تصفية حسب الوجهة' : 'Filter by destination'}
              className="px-3.5 py-2.5 rounded-xl text-sm bg-white/95 dark:bg-[#0b1827]/95 border border-[#10243a]/15 dark:border-[#d9c8a7]/25"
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
              title={isAr ? 'لا توجد فنادق منشورة تطابق البحث حالياً' : 'No Published Hotels Match Right Now'}
              description={
                isAr
                  ? 'نلتزم بعدم عرض أي فنادق أو أسعار غير محدثة. استخدم نموذج الطلب المجاور لإبلاغنا بالمدينة والتواريخ وسنؤكد لك التوافر الفوري.'
                  : 'We never list unverified hotel rates. Use the inquiry form beside this notice to request live availability for your dates.'
              }
            />
          </div>
          <div className="lg:col-span-6">
            <InquiryForm
              defaultServiceType="Hotel"
              defaultDestination={destination || q}
              defaultCheckIn={checkIn}
              defaultCheckOut={checkOut}
              sourcePage="/hotels"
              title={isAr ? 'طلب توافر وأسعار الفنادق' : 'Request Hotel Availability & Rates'}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-12">
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((h) => (
              <StaggerItem key={h.id}>
                <InteractiveCard>
                  <AppLink
                    to={`/hotels/${h.slug}`}
                    className="group adnan-card bg-white dark:bg-[#10243a] p-3 flex flex-col"
                  >
                    <div className="aspect-[16/10] rounded-xl bg-[#10243a]/10 overflow-hidden">
                      <img
                        src={h.images[0] || '/src/assets/images/hotel_luxury_suite_1797077133870.jpg'}
                        alt={isAr ? h.nameAr : h.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-2.5 pt-4 flex-1 flex flex-col">
                      <div className="flex items-center justify-between text-xs font-semibold text-[#4c8c8a]">
                        <span>{isAr ? h.destinationNameAr : h.destinationNameEn}</span>
                        {h.verifiedStarRating && (
                          <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            {h.verifiedStarRating}
                          </span>
                        )}
                      </div>
                      <h2 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1.5 mb-2">
                        {isAr ? h.nameAr : h.nameEn}
                      </h2>
                      <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] line-clamp-2 flex-1">
                        {isAr ? h.descriptionAr || h.addressAr : h.descriptionEn || h.addressEn}
                      </p>
                      <div className="mt-4 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs font-bold">
                        <span className="tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
                          {h.startingPrice
                            ? `${isAr ? 'تبدأ من' : 'From'} ${h.startingPrice.toLocaleString()} ${h.currencyCode ?? 'EGP'}`
                            : isAr
                              ? 'السعر عند الطلب'
                              : 'Upon Request'}
                        </span>
                        <span className="text-[#4c8c8a]">{isAr ? 'عرض التفاصيل' : 'View Details'}</span>
                      </div>
                    </div>
                  </AppLink>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGrid>

          <div className="max-w-3xl">
            <InquiryForm
              defaultServiceType="Hotel"
              defaultDestination={destination || q}
              defaultCheckIn={checkIn}
              defaultCheckOut={checkOut}
              sourcePage="/hotels"
              title={isAr ? 'تبحث عن فندق محدد آخر؟ اطلبه مباشرة' : 'Looking for another specific property?'}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export function HotelDetailPage({ slug }: { slug: string }) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [hotel, setHotel] = useState<HotelItem | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`/api/v1/public/hotels/${encodeURIComponent(slug)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Not found');
        return r.json();
      })
      .then((d: HotelItem) => {
        if (active) setHotel(d);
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
          title={isAr ? 'الفندق غير متاح حالياً' : 'Hotel Listing Not Found'}
          description={isAr ? 'ربما تم أرشفة هذا العرض أو تحديثه.' : 'This listing may have been archived or updated.'}
          actionLabel={isAr ? 'العودة إلى الفنادق' : 'Back to Hotels'}
          actionTo="/hotels"
        />
      </div>
    );
  }

  if (!hotel) {
    return <DetailSkeleton />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'الفنادق' : 'Hotels', to: '/hotels' },
          { label: isAr ? hotel.nameAr : hotel.nameEn },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <RevealSection className="lg:col-span-7 space-y-6">
          <div className="aspect-[16/10] rounded-2xl bg-[#10243a]/10 overflow-hidden border border-[#10243a]/12 dark:border-[#d9c8a7]/15 shadow-lg">
            <img
              src={hotel.images[0] || '/src/assets/images/hotel_luxury_suite_1797077133870.jpg'}
              alt={isAr ? hotel.nameAr : hotel.nameEn}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {hotel.images.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {hotel.images.slice(1, 5).map((img, i) => (
                <img key={i} src={img} alt="" referrerPolicy="no-referrer" className="aspect-video rounded-xl object-cover border border-[#10243a]/10" />
              ))}
            </div>
          )}

          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#4c8c8a] mb-2">
              <span>{isAr ? hotel.destinationNameAr : hotel.destinationNameEn}</span>
              {hotel.verifiedStarRating && (
                <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  {hotel.verifiedStarRating} {isAr ? 'نجوم' : 'Stars'}
                </span>
              )}
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {isAr ? hotel.nameAr : hotel.nameEn}
            </h1>
            <p className="flex items-center gap-1.5 text-sm text-[#5a636c] dark:text-[#b5c0cc] mt-2">
              <MapPin className="w-4 h-4 text-[#4c8c8a] shrink-0" />
              <span>{isAr ? hotel.addressAr : hotel.addressEn}</span>
            </p>
          </div>

          <div className="border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 pt-5">
            <h2 className="text-base font-bold mb-2">{isAr ? 'نظرة عامة' : 'Overview'}</h2>
            <p className="text-sm leading-relaxed text-[#5a636c] dark:text-[#b5c0cc] whitespace-pre-line">
              {isAr ? hotel.descriptionAr : hotel.descriptionEn}
            </p>
          </div>

          {hotel.amenities.length > 0 && (
            <div className="border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 pt-5">
              <h2 className="text-base font-bold mb-3">{isAr ? 'المرافق والخدمات' : 'Amenities'}</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {hotel.amenities.map((a, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-[#252b31] dark:text-[#f7f4ed]">
                    <Check className="w-4 h-4 text-[#4c8c8a]" />
                    <span>{a}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </RevealSection>

        <RevealSection delay={0.1} className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#10243a]/12 dark:border-[#d9c8a7]/20 bg-[#10243a] text-[#f7f4ed] p-5 shadow-md">
            <div className="text-xs font-semibold text-[#d9c8a7]">
              {isAr ? 'السعر الاسترشادي' : 'Rate Guidance'}
            </div>
            <div className="text-2xl font-bold tabular-nums mt-1">
              {hotel.startingPrice
                ? `${isAr ? 'تبدأ من' : 'From'} ${hotel.startingPrice.toLocaleString()} ${hotel.currencyCode ?? 'EGP'}`
                : isAr
                  ? 'السعر عند تأكيد التواريخ'
                  : 'Rate Confirmed Upon Inquiry'}
            </div>
          </div>

          <InquiryForm
            defaultServiceType="Hotel"
            defaultDestination={isAr ? hotel.nameAr : hotel.nameEn}
            sourcePage={`/hotels/${hotel.slug}`}
            title={isAr ? 'طلب حجز وتوافر هذا الفندق' : 'Request Availability for This Hotel'}
          />
        </RevealSection>
      </div>
    </div>
  );
}
