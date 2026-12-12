'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ChevronDown } from 'lucide-react';
import type {
  CarDto,
  DestinationDto,
  FaqItemDto,
  HotelDto,
  TestimonialDto,
  TripDto,
} from '@adnan-tours/shared-types';
import { ServiceCategoryType } from '@adnan-tours/shared-types';
import { motionPresets } from '@/lib/motion-presets';
import { InquiryForm } from '@/components/forms/InquiryForm';
import { SearchPanel } from '@/components/ui/SearchPanel';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HomeExperienceProps {
  destinations: DestinationDto[];
  hotels: HotelDto[];
  trips: TripDto[];
  cars: CarDto[];
  faqs: FaqItemDto[];
  testimonials: TestimonialDto[];
}

export function HomeExperience({
  destinations,
  hotels,
  trips,
  cars,
  faqs,
  testimonials,
}: HomeExperienceProps) {
  const t = useTranslations();
  const locale = useLocale();
  const isRtl = locale === 'ar';
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  const containerRef = useRef<HTMLDivElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const [selectedService, setSelectedService] = useState<ServiceCategoryType>(ServiceCategoryType.Trip);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced || window.innerWidth < 1024) return;

      if (horizontalTrackRef.current && destinations.length > 2) {
        const track = horizontalTrackRef.current;
        gsap.to(track, {
          xPercent: isRtl ? 35 : -35,
          ease: 'none',
          scrollTrigger: {
            trigger: track,
            start: 'top 75%',
            end: 'bottom 25%',
            scrub: 0.8,
          },
        });
      }
    },
    { scope: containerRef, dependencies: [destinations.length, isRtl] },
  );

  const whyItems = t.raw('sections.whyItems') as Array<{ title: string; body: string }>;
  const processSteps = t.raw('sections.processSteps') as Array<{ step: string; title: string; body: string }>;

  const editorialMoodCards = [
    {
      title: isRtl ? 'فنادق مختارة في القاهرة والوجهات السياحية' : 'Curated Hotels in Cairo & Beyond',
      image: '/images/hotel_luxury_suite_1797077133870.jpg',
      href: `/${locale}/hotels`,
    },
    {
      title: isRtl ? 'منتجعات البحر الأحمر والغردقة وشرم الشيخ' : 'Red Sea Coast & Resort Escapes',
      image: '/images/dest_red_sea_1797077132649.jpg',
      href: `/${locale}/destinations`,
    },
    {
      title: isRtl ? 'تراث الأقصر ومعابد وادي النيل' : 'Luxor Temples & Nile Heritage',
      image: '/images/dest_luxor_temple_1797077133785.jpg',
      href: `/${locale}/trips`,
    },
    {
      title: isRtl ? 'مغامرات الواحات والصحراء المصرية' : 'Western Desert & Oasis Expeditions',
      image: '/images/trip_desert_oasis_1797077134424.jpg',
      href: `/${locale}/trips`,
    },
    {
      title: isRtl ? 'سيارات حديثة بسائق أو بدون' : 'Chauffeured & Executive Car Rentals',
      image: '/images/car_executive_sedan_1797077133703.jpg',
      href: `/${locale}/cars`,
    },
  ];

  return (
    <div ref={containerRef} className="space-y-24 pb-20">
      {/* 2. Cinematic Hero */}
      <section className="relative overflow-hidden bg-[#10243A] text-[#F7F4ED]">
        <img
          src="/images/hero_cairo_nile_1797077133866.jpg"
          alt={isRtl ? 'منظر النيل في القاهرة عند الغروب' : 'Nile River in Cairo at golden hour'}
          referrerPolicy="no-referrer"
          // LCP element: load eagerly and fetch with high priority.
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#10243A] via-[#10243A]/65 to-[#10243A]/40" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl space-y-6">
            <p className="text-sm font-medium text-[#D9C8A7]">{t('brand.tagline')}</p>
            <h1 className="text-4xl font-bold leading-[1.15] tracking-tight sm:text-5xl lg:text-[3.5rem] text-balance">
              {t('hero.headline')}
            </h1>
            <p className="text-base sm:text-lg leading-relaxed text-[#F7F4ED]/85 max-w-2xl">
              {t('hero.subtitle')}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                href={`/${locale}/trips`}
                className="inline-flex items-center gap-2 rounded-lg bg-[#D9C8A7] px-6 py-3 text-sm font-semibold text-[#10243A] hover:bg-[#e3d6bc] transition-colors"
              >
                <span>{t('hero.primaryCta')}</span>
                <ArrowIcon className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center gap-2 rounded-lg border border-[#F7F4ED]/30 px-6 py-3 text-sm font-semibold text-[#F7F4ED] hover:bg-white/10 transition-colors"
              >
                <span>{t('hero.secondaryCta')}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Quick Service Search + Custom Travel Inquiry */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-12 relative z-10 space-y-6">
        <SearchPanel locale={locale} />

        <div className="rounded-xl border border-[#10243A]/10 dark:border-[#D9C8A7]/15 bg-white dark:bg-[#10243A] p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-[#10243A]/10 dark:border-white/10">
            <h2 className="text-lg font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('search.title')}</h2>
            <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-[#F7F4ED] dark:bg-[#0B1827] p-1">
              {[
                { type: ServiceCategoryType.Hotel, label: t('nav.hotels') },
                { type: ServiceCategoryType.Trip, label: t('nav.trips') },
                { type: ServiceCategoryType.CarRental, label: t('nav.cars') },
                { type: ServiceCategoryType.Flight, label: t('nav.flights') },
              ].map((item) => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setSelectedService(item.type)}
                  className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedService === item.type
                      ? 'bg-[#10243A] text-white dark:bg-[#D9C8A7] dark:text-[#10243A]'
                      : 'text-[#252B31]/75 dark:text-[#F7F4ED]/75 hover:text-[#10243A]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className="pt-6">
            <InquiryForm defaultServiceType={selectedService} sourcePage={`/${locale}`} />
          </div>
        </div>
      </section>

      {/* Editorial Visual Pillars */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
        {editorialMoodCards.map((card) => (
          <Link
            key={`${card.href}-${card.image}`}
            href={card.href}
            className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-[#10243A]"
          >
            <img
              src={card.image}
              alt={card.title}
              referrerPolicy="no-referrer"
              // Below-the-fold gallery: let the browser defer these loads.
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <p className="text-sm font-semibold text-white">{card.title}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* 4. Featured Destinations */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {t('sections.destinationsTitle')}
        </h2>
        {destinations.length === 0 ? (
          <p className="rounded-xl border border-[#10243A]/10 dark:border-white/10 p-6 text-sm text-[#5A636C] dark:text-[#B5C0CC]">
            {t('sections.destinationsEmpty')}
          </p>
        ) : (
          <div ref={horizontalTrackRef} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {destinations.map((dest) => (
              <motion.article
                key={dest.id}
                variants={motionPresets.fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2"
              >
                <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                  {isRtl ? dest.countryAr : dest.countryEn}
                </p>
                <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                  {isRtl ? dest.nameAr : dest.nameEn}
                </h3>
                {(isRtl ? dest.summaryAr : dest.summaryEn) && (
                  <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">
                    {isRtl ? dest.summaryAr : dest.summaryEn}
                  </p>
                )}
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* 5. Featured Hotel Offers */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
            {t('sections.hotelsTitle')}
          </h2>
          <Link href={`/${locale}/hotels`} className="text-sm font-medium text-[#4C8C8A] hover:underline whitespace-nowrap">
            {t('nav.hotels')}
          </Link>
        </div>
        {hotels.length === 0 ? (
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.hotelsEmpty')}</p>
            <Link href={`/${locale}/hotels`} className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A] whitespace-nowrap shrink-0">
              {t('nav.bookCta')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {hotels.map((hotel) => (
              <Link
                key={hotel.id}
                href={`/${locale}/hotels/${hotel.slug}`}
                className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2 hover:border-[#4C8C8A] transition-colors"
              >
                <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                  {isRtl ? hotel.destinationNameAr : hotel.destinationNameEn}
                </p>
                <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                  {isRtl ? hotel.nameAr : hotel.nameEn}
                </h3>
                <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">
                  {isRtl ? hotel.descriptionAr : hotel.descriptionEn}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 6. Popular Trips */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
            {t('sections.tripsTitle')}
          </h2>
          <Link href={`/${locale}/trips`} className="text-sm font-medium text-[#4C8C8A] hover:underline whitespace-nowrap">
            {t('nav.trips')}
          </Link>
        </div>
        {trips.length === 0 ? (
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.tripsEmpty')}</p>
            <Link href={`/${locale}/trips`} className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A] whitespace-nowrap shrink-0">
              {t('nav.bookCta')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-3">
            {trips.map((trip) => (
              <Link
                key={trip.id}
                href={`/${locale}/trips/${trip.slug}`}
                className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2 hover:border-[#4C8C8A] transition-colors"
              >
                <p className="text-xs text-[#5A636C] dark:text-[#B5C0CC] tabular-nums">
                  {isRtl ? trip.destinationNameAr : trip.destinationNameEn} · {trip.durationDays}d
                </p>
                <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                  {isRtl ? trip.nameAr : trip.nameEn}
                </h3>
                <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] line-clamp-2">
                  {isRtl ? trip.shortDescriptionAr : trip.shortDescriptionEn}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 7 & 8. Car Rental & Flight Inquiry Split */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 grid gap-6 lg:grid-cols-2 items-stretch">
        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('sections.carsTitle')}</h2>
            <p className="text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.carsBody')}</p>
            {cars.length > 0 && (
              <p className="text-xs text-[#4C8C8A] tabular-nums">{cars.length} vehicles available</p>
            )}
          </div>
          <div>
            <Link
              href={`/${locale}/cars`}
              className="inline-flex items-center gap-2 rounded-lg border border-[#10243A]/20 dark:border-[#D9C8A7]/30 px-4 py-2.5 text-sm font-semibold hover:bg-[#10243A]/5"
            >
              <span>{t('nav.cars')}</span>
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <h2 className="text-2xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('sections.flightsTitle')}</h2>
            <p className="text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.flightsBody')}</p>
          </div>
          <div>
            <Link
              href={`/${locale}/flights`}
              className="inline-flex items-center gap-2 rounded-lg bg-[#4C8C8A] px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              <span>{t('nav.flights')}</span>
              <ArrowIcon className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* 9. Why Choose Adnan Tours */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {t('sections.whyTitle')}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {whyItems.map((item) => (
            <div key={item.title} className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2.5">
              <h3 className="text-base font-bold text-[#10243A] dark:text-[#D9C8A7]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 10. Booking Process Explanation */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {t('sections.processTitle')}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {processSteps.map((step) => (
            <div key={step.step} className="rounded-xl border border-[#10243A]/10 dark:border-white/10 p-6 space-y-2">
              <span className="font-mono text-sm font-semibold text-[#4C8C8A] tabular-nums">{step.step}</span>
              <h3 className="text-lg font-semibold text-[#10243A] dark:text-[#F7F4ED]">{step.title}</h3>
              <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 11. Verified Testimonials (only rendered when supplied in CMS) */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {testimonials.map((item) => (
              <blockquote key={item.id} className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-3">
                <p className="text-sm leading-relaxed">“{isRtl ? item.quoteAr : item.quoteEn}”</p>
                <footer className="text-xs text-[#5A636C] dark:text-[#B5C0CC]">
                  {item.authorName}
                  {(isRtl ? item.authorRoleAr : item.authorRoleEn) && ` · ${isRtl ? item.authorRoleAr : item.authorRoleEn}`}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>
      )}

      {/* 12. FAQ */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {t('sections.faqTitle')}
        </h2>
        {faqs.length === 0 ? (
          <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">{t('sections.faqEmpty')}</p>
        ) : (
          <div className="divide-y divide-[#10243A]/10 dark:divide-white/10 rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A]">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div key={faq.id} className="p-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="flex w-full items-center justify-between gap-4 text-start text-sm font-semibold"
                  >
                    <span>{isRtl ? faq.questionAr : faq.questionEn}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <p className="pt-3 text-sm leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">
                      {isRtl ? faq.answerAr : faq.answerEn}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 13. Final CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#10243A] px-6 py-12 text-[#F7F4ED] sm:px-12 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl font-bold">{t('sections.finalCtaTitle')}</h2>
            <p className="text-sm text-[#F7F4ED]/80">{t('sections.finalCtaBody')}</p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href={`/${locale}/contact`}
              className="rounded-lg bg-[#D9C8A7] px-5 py-3 text-sm font-semibold text-[#10243A] hover:opacity-90"
            >
              {t('nav.bookCta')}
            </Link>
            <a
              href="tel:01114141014"
              dir="ltr"
              className="rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white tabular-nums hover:bg-white/10"
            >
              01114141014
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
