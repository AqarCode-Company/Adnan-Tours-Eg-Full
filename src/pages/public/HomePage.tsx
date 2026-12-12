import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  Car,
  ChevronDown,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../../lib/app-context';
import { AppLink, navigate } from '../../lib/router';
import type { HomeDataPayload } from '../../lib/types';
import { EmptyState, InquiryForm } from '../../components/InquiryWidgets';
import { DatePickerField } from '../../components/FormControls';
import {
  EASE_LUXURY,
  HeroParallaxImage,
  InteractiveCard,
  MotionTabPill,
  RevealSection,
  SPRING_SNAPPY,
  StaggerGrid,
  StaggerItem,
} from '../../components/MotionPrimitives';

export function HomePage() {
  const { locale, settings } = useApp();
  const isAr = locale === 'ar';

  const [data, setData] = useState<HomeDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTab, setSearchTab] = useState<'Hotel' | 'Trip' | 'Car' | 'Flight'>('Hotel');
  const [searchQuery, setSearchQuery] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/v1/public/home')
      .then((r) => r.json())
      .then((payload: HomeDataPayload) => {
        if (active) setData(payload);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    const qs = params.toString() ? `?${params.toString()}` : '';

    if (searchTab === 'Hotel') navigate(`/hotels${qs}`);
    else if (searchTab === 'Trip') navigate(`/trips${qs}`);
    else if (searchTab === 'Car') navigate(`/cars${qs}`);
    else navigate('/flights');
  }

  const factualFaqs =
    data && data.faqs.length > 0
      ? data.faqs
      : [
          {
            id: 'faq-1',
            questionAr: 'كيف تتم عملية تأكيد الحجز لدى عدنان تورز؟',
            questionEn: 'How does booking confirmation work at Adnan Tours?',
            answerAr:
              'عند إرسال طلبك عبر الموقع، يتولى مستشار السفر بمكتب المعادي فحص التوافر الفعلي والأسعار لدى الفندق أو شركة الطيران أو المورد، ثم يرسل لك عرضاً كتابياً شفافاً. لا يتم اعتماد أي حجز أو طلب دفع إلا بعد موافقتك.',
            answerEn:
              'When you submit a request, a Maadi desk specialist checks live supplier availability and rates before issuing a written quote. Reservations are only confirmed once supplier availability is verified and you approve.',
            sortOrder: 1,
            isPublished: true,
          },
          {
            id: 'faq-2',
            questionAr: 'لماذا لا تظهر بعض الأسعار أو التوافر اللحظي لبعض الخدمات؟',
            questionEn: 'Why are some rates marked as Upon Request?',
            answerAr:
              'نلتزم بعدم عرض أي أسعار تقديرية أو جداول طيران غير مؤكدة. في الخدمات التي تتغير أسعارها لحظياً، نقوم بمراجعة السعر الفعلي لحظة طلبك لضمان الدقة الكاملة.',
            answerEn:
              'We never publish fabricated rates or speculative flight schedules. When pricing varies dynamically with suppliers, our team confirms the exact live rate upon request.',
            sortOrder: 2,
            isPublished: true,
          },
          {
            id: 'faq-3',
            questionAr: 'أين يقع مكتب عدنان تورز وما هي ساعات العمل؟',
            questionEn: 'Where is the Adnan Tours office located and what are working hours?',
            answerAr: `${settings.addressAr} — ساعات العمل: ${settings.businessHoursAr} — هاتف وواتساب: ${settings.phone}`,
            answerEn: `${settings.addressEn} — Hours: ${settings.businessHoursEn} — Phone: ${settings.phone}`,
            sortOrder: 3,
            isPublished: true,
          },
        ];

  const pillars = [
    {
      to: '/hotels',
      img: '/src/assets/images/hotel_luxury_suite_1797077133870.jpg',
      eyebrowAr: 'الإقامة الفندقية',
      eyebrowEn: 'Hospitality',
      titleAr: 'فنادق ومنتجعات مختارة',
      titleEn: 'Curated Hotels & Resorts',
      descAr: 'تنسيق مباشر للإقامات الفندقية في القاهرة والبحر الأحمر والأقصر وأسوان وخارج مصر.',
      descEn: 'Verified stays across Cairo, the Red Sea, Upper Egypt, and international gateways.',
    },
    {
      to: '/trips',
      img: '/src/assets/images/dest_luxor_temple_1797077133785.jpg',
      eyebrowAr: 'البرامج السياحية',
      eyebrowEn: 'Guided Journeys',
      titleAr: 'رحلات وبرامج متكاملة',
      titleEn: 'Curated Trips & Tours',
      descAr: 'برامج ثقافية وتاريخية ونيلية منظمة بخطط واضحة ومرشدين متخصصين.',
      descEn: 'Structured cultural, Nile, and multi-day itineraries coordinated end to end.',
    },
    {
      to: '/cars',
      img: '/src/assets/images/car_executive_sedan_1797077133703.jpg',
      eyebrowAr: 'التنقلات والسيارات',
      eyebrowEn: 'Ground Mobility',
      titleAr: 'تأجير سيارات وتنقلات خاصة',
      titleEn: 'Car Rental & Private Transfers',
      descAr: 'استقبال مطار القاهرة الدولي وتأجير سيارات حديثة بمرونة كاملة في المواعيد.',
      descEn: 'Cairo airport pickups and vetted vehicles for business or family itineraries.',
    },
    {
      to: '/flights',
      img: '/src/assets/images/dest_red_sea_1797077132649.jpg',
      eyebrowAr: 'تذاكر الطيران',
      eyebrowEn: 'Airline Desk',
      titleAr: 'استفسارات ومواعيد الطيران',
      titleEn: 'Live Airline Fare Checks',
      descAr: 'فحص دقيق لخطوط الطيران والمواعيد الفعلية وتقديم أنسب مسار وسعر لرحلتك.',
      descEn: 'Specialist route verification across airlines without automated fare surprises.',
    },
    {
      to: '/destinations',
      img: '/src/assets/images/trip_desert_oasis_1797077134424.jpg',
      eyebrowAr: 'اكتشف مصر والعالم',
      eyebrowEn: 'Destinations',
      titleAr: 'وجهات داخلية ودولية',
      titleEn: 'Egypt & Beyond',
      descAr: 'من سحر الواحات والبحر الأحمر إلى رحلات السفر الدولية المصممة حسب طلبك.',
      descEn: 'From Egyptian oases and coastal retreats to tailored outbound travel.',
    },
  ];

  return (
    <div>
      {/* 1. HERO SECTION WITH PARALLAX & CHOREOGRAPHED ENTRY */}
      <section className="relative min-h-[78vh] flex items-end overflow-hidden bg-[#10243a]">
        <HeroParallaxImage
          src="/src/assets/images/hero_cairo_nile_1797077133866.jpg"
          alt={isAr ? 'إطلالة القاهرة والنيل — عدنان تورز' : 'Cairo and the Nile skyline — Adnan Tours'}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0b1827] via-[#0b1827]/60 to-[#0b1827]/25" />

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-20 sm:pb-24">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.09 } },
            }}
            className="max-w-3xl space-y-5"
          >
            <motion.div
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_LUXURY } },
              }}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#d9c8a7]"
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span>{isAr ? settings.addressAr : settings.addressEn}</span>
            </motion.div>

            <motion.h1
              variants={{
                hidden: { opacity: 0, y: 20 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: EASE_LUXURY } },
              }}
              className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold text-[#f7f4ed] leading-[1.12] [text-wrap:balance]"
            >
              {isAr ? settings.taglineAr : settings.taglineEn}
            </motion.h1>

            <motion.p
              variants={{
                hidden: { opacity: 0, y: 16 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_LUXURY } },
              }}
              className="text-base sm:text-lg text-[#f7f4ed]/85 max-w-2xl leading-relaxed"
            >
              {isAr
                ? 'عدنان تورز — شريكك السياحي في سرايات المعادي بالقاهرة لتنسيق حجوزات الفنادق، البرامج السياحية، تأجير السيارات، واستفسارات الطيران بشفافية تامة ومتابعة مباشرة.'
                : 'Adnan Tours in Sarayat El Maadi, Cairo — coordinating hotel reservations, guided tours, private car rentals, and flight desk inquiries with transparent human verification.'}
            </motion.p>

            <motion.div
              variants={{
                hidden: { opacity: 0, y: 14 },
                visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: EASE_LUXURY } },
              }}
              className="flex flex-wrap items-center gap-3 pt-2"
            >
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={SPRING_SNAPPY}>
                <AppLink
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#d9c8a7] text-[#10243a] text-sm font-bold hover:bg-[#e5d7bb] transition-colors shadow-lg"
                >
                  <span>{isAr ? 'ابدأ طلب رحلتك الآن' : 'Request Custom Quote'}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </AppLink>
              </motion.div>
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={SPRING_SNAPPY}>
                <AppLink
                  to="/hotels"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl border border-white/30 bg-white/10 backdrop-blur-md text-white text-sm font-semibold hover:bg-white/15 transition-colors"
                >
                  <span>{isAr ? 'استعرض الفنادق والخدمات' : 'Explore Services'}</span>
                </AppLink>
              </motion.div>
            </motion.div>
          </motion.div>
        </div>

        {/* Subtle Animated Scroll Cue */}
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.75, y: [0, 6, 0] }}
          transition={{ opacity: { delay: 0.9, duration: 0.5 }, y: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' } }}
          className="hidden sm:flex absolute bottom-14 end-8 z-10 flex-col items-center gap-1 text-[#d9c8a7]"
        >
          <ChevronDown className="w-5 h-5" />
        </motion.div>
      </section>

      {/* 2. FLOATING ROUNDED MULTI-SERVICE TRAVEL SEARCH HUB */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, delay: 0.18, ease: EASE_LUXURY }}
        className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 -mt-10"
      >
        <div className="rounded-2xl bg-white/95 dark:bg-[#10243a]/95 backdrop-blur-lg border border-[#10243a]/12 dark:border-[#d9c8a7]/20 shadow-2xl p-5 sm:p-6">
          <div className="flex flex-wrap gap-2 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 pb-4 mb-5">
            {(
              [
                { key: 'Hotel', icon: Building2, labelAr: 'الفنادق', labelEn: 'Hotels' },
                { key: 'Trip', icon: Compass, labelAr: 'الرحلات والبرامج', labelEn: 'Trips & Tours' },
                { key: 'Car', icon: Car, labelAr: 'تأجير السيارات', labelEn: 'Car Rental' },
                { key: 'Flight', icon: Plane, labelAr: 'طلب طيران', labelEn: 'Flight Inquiry' },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = searchTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setSearchTab(tab.key)}
                  className={`relative z-10 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap ${
                    active
                      ? 'text-[#f7f4ed] dark:text-[#10243a]'
                      : 'text-[#5a636c] dark:text-[#b5c0cc] hover:text-[#10243a] dark:hover:text-[#f7f4ed]'
                  }`}
                >
                  {active && <MotionTabPill layoutId="home-search-hub-tab" />}
                  <Icon className="w-4 h-4" />
                  <span>{isAr ? tab.labelAr : tab.labelEn}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold mb-1.5 text-[#5a636c] dark:text-[#b5c0cc]">
                {searchTab === 'Flight'
                  ? isAr
                    ? 'مسار الرحلة المطلوب'
                    : 'Preferred Route'
                  : searchTab === 'Car'
                    ? isAr
                      ? 'نوع السيارة أو الموديل'
                      : 'Vehicle Type or Model'
                    : isAr
                      ? 'الوجهة أو اسم الفندق / البرنامج'
                      : 'Destination, Hotel, or Tour Keyword'}
              </label>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  isAr ? 'مثال: القاهرة، شرم الشيخ، الأقصر...' : 'e.g. Cairo, Red Sea, Luxor...'
                }
                className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
              />
            </div>
            <div className="md:col-span-3">
              <DatePickerField
                label={isAr ? 'من تاريخ' : 'Check-in / Start'}
                value={checkIn}
                onChange={(next) => {
                  setCheckIn(next);
                  if (checkOut && next && checkOut < next) {
                    setCheckOut(next);
                  }
                }}
                placeholderAr="اختر تاريخ البداية"
                placeholderEn="Start date"
              />
            </div>
            <div className="md:col-span-3">
              <DatePickerField
                label={isAr ? 'إلى تاريخ' : 'Check-out / End'}
                value={checkOut}
                onChange={setCheckOut}
                minDate={checkIn || undefined}
                placeholderAr="اختر تاريخ النهاية"
                placeholderEn="End date"
                alignEnd
              />
            </div>
            <div className="md:col-span-2">
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={SPRING_SNAPPY}
                className="w-full py-2.5 px-4 rounded-xl bg-[#4c8c8a] text-white text-sm font-bold hover:opacity-95 shadow-sm"
              >
                {searchTab === 'Flight'
                  ? isAr
                    ? 'طلب تسعير'
                    : 'Flight Desk'
                  : isAr
                    ? 'بحث واستعراض'
                    : 'Browse'}
              </motion.button>
            </div>
          </form>
        </div>
      </motion.section>

      {/* 3. CORE SERVICES & VISUAL SHOWCASE */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="text-xs font-bold text-[#4c8c8a] mb-2">
              {isAr ? 'خدماتنا السياحية' : 'Core Travel Divisions'}
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {isAr ? 'حلول سفر متكاملة تحت سقف واحد' : 'Integrated Travel Planning from Cairo'}
            </h2>
          </div>
          <AppLink
            to="/contact"
            className="text-sm font-bold text-[#4c8c8a] hover:underline inline-flex items-center gap-1.5"
          >
            <span>{isAr ? 'صمم رحلتك الخاصة' : 'Plan a custom itinerary'}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </AppLink>
        </div>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {pillars.map((p) => (
            <StaggerItem key={p.to} className="flex">
              <InteractiveCard className="w-full flex">
                <AppLink
                  to={p.to}
                  className="group adnan-card w-full bg-white dark:bg-[#10243a] p-2.5 flex flex-col"
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#10243a]/10">
                    <img
                      src={p.img}
                      alt={isAr ? p.titleAr : p.titleEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-2.5 pt-3.5 flex-1 flex flex-col">
                    <span className="text-[11px] font-bold text-[#4c8c8a]">
                      {isAr ? p.eyebrowAr : p.eyebrowEn}
                    </span>
                    <h3 className="text-base font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1 mb-2">
                      {isAr ? p.titleAr : p.titleEn}
                    </h3>
                    <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed flex-1">
                      {isAr ? p.descAr : p.descEn}
                    </p>
                  </div>
                </AppLink>
              </InteractiveCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </RevealSection>

      {/* Featured Destinations Section when published in CMS */}
      {data && data.destinations && data.destinations.length > 0 && (
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold text-[#4c8c8a]">
                {isAr ? 'وجهات مختارة' : 'Featured Gateways'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
                {isAr ? 'استكشف الوجهات السياحية' : 'Curated Destinations'}
              </h2>
            </div>
            <AppLink to="/destinations" className="text-xs font-bold text-[#4c8c8a] hover:underline">
              {isAr ? 'عرض جميع الوجهات' : 'All destinations'}
            </AppLink>
          </div>
          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.destinations.slice(0, 6).map((d) => (
              <StaggerItem key={d.id}>
                <InteractiveCard>
                  <AppLink
                    to={`/hotels?destination=${encodeURIComponent(d.nameEn)}`}
                    className="group adnan-card bg-white dark:bg-[#10243a] p-3 flex flex-col"
                  >
                    <div className="aspect-[16/10] rounded-xl bg-[#10243a]/10 overflow-hidden relative">
                      <img
                        src={d.coverImageUrl || '/src/assets/images/dest_red_sea_1797077132649.jpg'}
                        alt={isAr ? d.nameAr : d.nameEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-2.5 pt-4">
                      <div className="text-xs font-bold text-[#4c8c8a]">
                        {isAr ? d.countryAr : d.countryEn}
                      </div>
                      <h3 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
                        {isAr ? d.nameAr : d.nameEn}
                      </h3>
                      {(d.summaryAr || d.summaryEn) && (
                        <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1.5 line-clamp-2">
                          {isAr ? d.summaryAr : d.summaryEn}
                        </p>
                      )}
                    </div>
                  </AppLink>
                </InteractiveCard>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </RevealSection>
      )}

      {/* 4. LIVE FEATURED CATALOG */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 space-y-16">
        {/* Featured Hotels */}
        <RevealSection>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold text-[#4c8c8a]">
                {isAr ? 'الإقامة' : 'Accommodations'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
                {isAr ? 'الفنادق المتاحة' : 'Published Hotels'}
              </h2>
            </div>
            <AppLink to="/hotels" className="text-xs font-bold text-[#4c8c8a] hover:underline">
              {isAr ? 'عرض جميع الفنادق' : 'View all hotels'}
            </AppLink>
          </div>

          {!loading && (!data || data.hotels.length === 0) ? (
            <EmptyState
              title={isAr ? 'عروض الفنادق قيد التحديث من الموردين' : 'Hotel Catalog Being Curated'}
              description={
                isAr
                  ? 'لا نعرض أسعاراً تقديرية قبل التحقق الفعلي. يمكنك طلب أي فندق في القاهرة أو مصر أو الخارج وسنرد عليك بأفضل سعر متاح.'
                  : 'We only publish verified properties. Submit your preferred city and dates and our Cairo desk will confirm live hotel options.'
              }
              actionLabel={isAr ? 'اطلب توافر فندق الآن' : 'Request Hotel Quote'}
              actionTo="/hotels"
            />
          ) : (
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(data?.hotels ?? []).slice(0, 3).map((h) => (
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
                        <div className="flex items-center justify-between gap-2 text-xs text-[#4c8c8a] font-semibold">
                          <span>{isAr ? h.destinationNameAr : h.destinationNameEn}</span>
                          {h.verifiedStarRating && (
                            <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 tabular-nums">
                              <Star className="w-3.5 h-3.5 fill-current" />
                              {h.verifiedStarRating}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-bold mt-1.5 mb-2 text-[#10243a] dark:text-[#f7f4ed]">
                          {isAr ? h.nameAr : h.nameEn}
                        </h3>
                        <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] line-clamp-2 flex-1">
                          {isAr ? h.addressAr : h.addressEn}
                        </p>
                        <div className="mt-4 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs font-bold">
                          <span className="tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
                            {h.startingPrice
                              ? `${isAr ? 'تبدأ من' : 'From'} ${h.startingPrice.toLocaleString()} ${h.currencyCode ?? 'EGP'}`
                              : isAr
                                ? 'السعر عند الطلب'
                                : 'Upon Request'}
                          </span>
                          <span className="text-[#4c8c8a]">{isAr ? 'تفاصيل الفندق' : 'Details'}</span>
                        </div>
                      </div>
                    </AppLink>
                  </InteractiveCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </RevealSection>

        {/* Popular Trips & Tours */}
        <RevealSection>
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-bold text-[#4c8c8a]">
                {isAr ? 'البرامج السياحية' : 'Experiences'}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
                {isAr ? 'الرحلات والبرامج المعتمدة' : 'Curated Trips & Tours'}
              </h2>
            </div>
            <AppLink to="/trips" className="text-xs font-bold text-[#4c8c8a] hover:underline">
              {isAr ? 'عرض جميع الرحلات' : 'View all trips'}
            </AppLink>
          </div>

          {!loading && (!data || data.trips.length === 0) ? (
            <EmptyState
              title={isAr ? 'برامج رحلات مخصصة حسب موعدك' : 'Custom Trips Tailored to Your Dates'}
              description={
                isAr
                  ? 'لم يتم نشر برامج جماعية ثابتة بعد. شاركنا وجهتك ومدتك المفضلة في مصر أو الخارج لنجهز لك خط سير كامل.'
                  : 'Verified group departures are added as seasons open. Share your dates and interests for a tailor-made itinerary.'
              }
              actionLabel={isAr ? 'تخطيط برنامج رحلة' : 'Request Custom Trip'}
              actionTo="/trips"
            />
          ) : (
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(data?.trips ?? []).slice(0, 3).map((t) => (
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
                        <div className="flex items-center justify-between text-xs text-[#4c8c8a] font-semibold">
                          <span>{isAr ? t.destinationNameAr : t.destinationNameEn}</span>
                          <span className="tabular-nums">
                            {t.durationDays} {isAr ? 'أيام' : t.durationDays === 1 ? 'Day' : 'Days'}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold mt-1.5 mb-2 text-[#10243a] dark:text-[#f7f4ed]">
                          {isAr ? t.nameAr : t.nameEn}
                        </h3>
                        <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] line-clamp-2 flex-1">
                          {isAr ? t.shortDescriptionAr : t.shortDescriptionEn}
                        </p>
                        <div className="mt-4 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs font-bold">
                          <span className="tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
                            {t.price
                              ? `${t.price.toLocaleString()} ${t.currencyCode ?? 'EGP'}`
                              : isAr
                                ? 'حسب عدد الأفراد'
                                : 'Quote on Request'}
                          </span>
                          <span className="text-[#4c8c8a]">{isAr ? 'خط السير' : 'Itinerary'}</span>
                        </div>
                      </div>
                    </AppLink>
                  </InteractiveCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </RevealSection>

        {/* Cars Showcase when published */}
        {data && data.cars.length > 0 && (
          <RevealSection>
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-bold text-[#4c8c8a]">
                  {isAr ? 'أسطول النقل' : 'Fleet'}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
                  {isAr ? 'سيارات متاحة للتأجير' : 'Available Rental Vehicles'}
                </h2>
              </div>
              <AppLink to="/cars" className="text-xs font-bold text-[#4c8c8a] hover:underline">
                {isAr ? 'عرض جميع السيارات' : 'View all vehicles'}
              </AppLink>
            </div>
            <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {data.cars.slice(0, 3).map((c) => (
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
                      <div className="p-2.5 pt-4">
                        <div className="text-xs font-semibold text-[#4c8c8a]">
                          {c.year} · {c.transmission} · {c.passengerCapacity} {isAr ? 'ركاب' : 'Seats'}
                        </div>
                        <h3 className="text-lg font-bold mt-1 text-[#10243a] dark:text-[#f7f4ed]">
                          {c.make} {c.model}
                        </h3>
                        <div className="mt-3 text-xs font-bold text-[#10243a] dark:text-[#d9c8a7] tabular-nums">
                          {c.dailyPrice
                            ? `${c.dailyPrice.toLocaleString()} ${c.currencyCode ?? 'EGP'} / ${isAr ? 'يوم' : 'day'}`
                            : isAr
                              ? 'السعر عند الطلب'
                              : 'Upon Request'}
                        </div>
                      </div>
                    </AppLink>
                  </InteractiveCard>
                </StaggerItem>
              ))}
            </StaggerGrid>
          </RevealSection>
        )}

        {/* Active Offers when published */}
        {data && data.offers.length > 0 && (
          <RevealSection className="rounded-2xl bg-[#10243a] text-[#f7f4ed] p-6 sm:p-10 border border-[#d9c8a7]/25 shadow-xl">
            <div className="flex items-center gap-2 text-xs font-bold text-[#d9c8a7] mb-4">
              <Sparkles className="w-4 h-4" />
              <span>{isAr ? 'عروض موسمية مفعّلة' : 'Active Seasonal Offers'}</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {data.offers.map((o) => (
                <div key={o.id} className="rounded-xl border border-white/15 bg-white/5 p-5">
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="text-lg font-bold text-[#d9c8a7]">{isAr ? o.titleAr : o.titleEn}</h3>
                    {o.discountPercent && (
                      <span className="px-2.5 py-0.5 rounded-md bg-[#4c8c8a] text-white text-xs font-bold tabular-nums">
                        {o.discountPercent}%
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed mb-4">
                    {isAr ? o.descriptionAr : o.descriptionEn}
                  </p>
                  <AppLink to="/offers" className="text-xs font-bold text-[#d9c8a7] hover:underline">
                    {isAr ? 'طلب الاستفادة من العرض' : 'Inquire about offer'}
                  </AppLink>
                </div>
              ))}
            </div>
          </RevealSection>
        )}
      </section>

      {/* 5. FLIGHT DESK SPOTLIGHT */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
        <div className="adnan-card bg-white dark:bg-[#10243a] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[#4c8c8a]">
              <Plane className="w-4 h-4" />
              <span>{isAr ? 'مكتب استفسارات الطيران' : 'Dedicated Flight Inquiry Desk'}</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {isAr
                ? 'تسعير فعلي وفوري لرحلات الطيران بدون جداول وهمية'
                : 'Verified Airline Schedules & Live Fare Quotes'}
            </h2>
            <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed">
              {isAr
                ? 'أرسل نقطة المغادرة والوجهة والتواريخ المطلوبة، وسيقوم فريق الطيران لدينا بفحص رحلات شركات الطيران الفعلية وموافاتك بأفضل المسارات والدرجات المتاحة.'
                : 'Send your origin, destination, cabin preference, and passenger count. Our flight specialists inspect live airline inventory and respond with accurate options.'}
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} transition={SPRING_SNAPPY}>
              <AppLink
                to="/flights"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-bold shadow-sm"
              >
                <Plane className="w-4 h-4" />
                <span>{isAr ? 'تقديم طلب طيران' : 'Open Flight Request'}</span>
              </AppLink>
            </motion.div>
            <motion.a
              href={`https://wa.me/${settings.whatsAppNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_SNAPPY}
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-[#4c8c8a] text-sm font-bold text-[#10243a] dark:text-[#f7f4ed]"
            >
              <MessageCircle className="w-4 h-4 text-[#4c8c8a]" />
              <span>{isAr ? 'واتساب الطيران' : 'WhatsApp'}</span>
            </motion.a>
          </div>
        </div>
      </RevealSection>

      {/* 6. WHY CHOOSE ADNAN TOURS & HOW BOOKING WORKS */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="space-y-6">
          <div>
            <span className="text-xs font-bold text-[#4c8c8a]">
              {isAr ? 'التزامنا العملي' : 'Operating Principles'}
            </span>
            <h2 className="font-display text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
              {isAr ? 'لماذا عدنان تورز؟' : 'Why Travel with Adnan Tours'}
            </h2>
          </div>

          <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              {
                icon: MapPin,
                titleAr: 'مقر فعلي في سرايات المعادي',
                titleEn: 'Cairo Office Presence',
                descAr: 'مرحب بك دائماً في مكتبنا بسرايات المعادي أو عبر الهاتف والواتساب الرسمي.',
                descEn: 'Accessible in person at Sarayat El Maadi, Cairo, or via our official desk line.',
              },
              {
                icon: ShieldCheck,
                titleAr: 'تأكيد بعد فحص الموردين',
                titleEn: 'Verified Confirmations',
                descAr: 'لا نعتمد أي حجز قبل تأكيد التوافر الفعلي من الفندق أو شركة الطيران أو أسطول النقل.',
                descEn: 'No speculative bookings — every reservation follows direct supplier confirmation.',
              },
              {
                icon: Users,
                titleAr: 'متابعة شخصية مستمرة',
                titleEn: 'Dedicated Human Specialist',
                descAr: 'مستشار واحد يتابع طلبك منذ الاستفسار وحتى إتمام الرحلة والعودة.',
                descEn: 'One accountable coordinator follows your inquiry from quote to return.',
              },
              {
                icon: CalendarCheck,
                titleAr: 'شفافية كاملة في التسعير',
                titleEn: 'Transparent Quoting',
                descAr: 'توضيح كامل للشروط والشموليات والسياسات قبل أي التزام مالي.',
                descEn: 'Clear written breakdown of inclusions and policies before any payment step.',
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <StaggerItem key={i}>
                  <InteractiveCard className="h-full">
                    <div className="adnan-card h-full bg-white dark:bg-[#10243a] p-5">
                      <div className="w-9 h-9 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] flex items-center justify-center text-[#4c8c8a] mb-3">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h3 className="text-sm font-bold text-[#10243a] dark:text-[#f7f4ed] mb-1.5">
                        {isAr ? item.titleAr : item.titleEn}
                      </h3>
                      <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed">
                        {isAr ? item.descAr : item.descEn}
                      </p>
                    </div>
                  </InteractiveCard>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>

        <div className="adnan-card bg-white dark:bg-[#10243a] p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <span className="text-xs font-bold text-[#4c8c8a]">
              {isAr ? 'آلية العمل' : 'Workflow'}
            </span>
            <h2 className="font-display text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1 mb-6">
              {isAr ? 'كيف يتم الحجز خطوة بخطوة' : 'How Booking Works'}
            </h2>
            <ol className="space-y-5">
              {[
                {
                  n: '01',
                  titleAr: 'إرسال الطلب',
                  titleEn: 'Submit Inquiry',
                  descAr: 'اختر الخدمة المطلوبة وأرسل بياناتك وتواريخك لتحصل فوراً على رقم مرجع للمتابعة.',
                  descEn: 'Send your destination, dates, and group size to receive an instant tracking reference.',
                },
                {
                  n: '02',
                  titleAr: 'مراجعة التوافر لدى الموردين',
                  titleEn: 'Live Supplier Check',
                  descAr: 'يتواصل فريقنا مع الفنادق أو شركات الطيران أو مقدمي السيارات لتأكيد التوافر الفعلي.',
                  descEn: 'Our Cairo team checks real-time availability directly with hotels, airlines, and fleets.',
                },
                {
                  n: '03',
                  titleAr: 'اعتماد العرض الكتابي',
                  titleEn: 'Review Transparent Quote',
                  descAr: 'تصلك تفاصيل السعر والشروط ومستوى الإلغاء لمراجعتها والموافقة عليها.',
                  descEn: 'Receive full written rates, inclusions, and terms to review at your pace.',
                },
                {
                  n: '04',
                  titleAr: 'التأكيد الرسمي ووثائق السفر',
                  titleEn: 'Confirmed Travel Documents',
                  descAr: 'بعد تأكيد المورد النهائي، نرسل لك مستندات الحجز وأرقام المتابعة المباشرة.',
                  descEn: 'Upon final supplier lock, your official booking confirmation and vouchers are issued.',
                },
              ].map((step) => (
                <li key={step.n} className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-xl shrink-0 flex items-center justify-center bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/25 text-xs font-bold tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
                    {step.n}
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-[#10243a] dark:text-[#f7f4ed]">
                      {isAr ? step.titleAr : step.titleEn}
                    </h4>
                    <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1 leading-relaxed">
                      {isAr ? step.descAr : step.descEn}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-6 pt-5 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs">
            <span className="text-[#5a636c] dark:text-[#b5c0cc]">
              {isAr ? 'لديك رقم مرجع بالفعل؟' : 'Already submitted an inquiry?'}
            </span>
            <AppLink to="/track" className="font-bold text-[#4c8c8a] hover:underline">
              {isAr ? 'تابع حالة طلبك الآن' : 'Track status'}
            </AppLink>
          </div>
        </div>
      </RevealSection>

      {/* 7. VERIFIED TESTIMONIALS */}
      {data && data.testimonials.length > 0 && (
        <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20">
          <h2 className="font-display text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed] mb-6">
            {isAr ? 'تجارب مسافرين موثقة' : 'Verified Traveler Notes'}
          </h2>
          <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {data.testimonials.map((t) => (
              <StaggerItem key={t.id}>
                <blockquote className="adnan-card bg-white dark:bg-[#10243a] p-6">
                  <p className="text-sm leading-relaxed text-[#252b31] dark:text-[#f7f4ed]">
                    “{isAr ? t.quoteAr : t.quoteEn}”
                  </p>
                  <footer className="mt-4 pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 text-xs font-bold">
                    {t.authorName}
                    {(t.authorRoleAr || t.authorRoleEn) && (
                      <span className="block font-normal text-[#5a636c] dark:text-[#b5c0cc]">
                        {isAr ? t.authorRoleAr : t.authorRoleEn}
                      </span>
                    )}
                  </footer>
                </blockquote>
              </StaggerItem>
            ))}
          </StaggerGrid>
        </RevealSection>
      )}

      {/* 8. FAQ & DIRECT INQUIRY SECTION */}
      <RevealSection className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6 space-y-4">
          <span className="text-xs font-bold text-[#4c8c8a]">
            {isAr ? 'الأسئلة الشائعة' : 'Common Questions'}
          </span>
          <h2 className="font-display text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
            {isAr ? 'إجابات واضحة قبل السفر' : 'Clear Answers Before You Book'}
          </h2>

          <div className="space-y-3 pt-2">
            {factualFaqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="adnan-card bg-white dark:bg-[#10243a] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="w-full px-5 py-4 text-start flex items-center justify-between gap-4 text-sm font-bold text-[#10243a] dark:text-[#f7f4ed]"
                  >
                    <span>{isAr ? faq.questionAr : faq.questionEn}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#4c8c8a] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: EASE_LUXURY }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 pb-4 text-xs leading-relaxed text-[#5a636c] dark:text-[#b5c0cc] border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 pt-3">
                          {isAr ? faq.answerAr : faq.answerEn}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="adnan-card bg-white dark:bg-[#10243a] p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="text-xs">
              <div className="font-bold text-[#10243a] dark:text-[#f7f4ed]">
                {isAr ? 'اتصال هاتفي مباشر بمكتب المعادي' : 'Call the Maadi Cairo Desk'}
              </div>
              <div className="text-[#5a636c] dark:text-[#b5c0cc] mt-0.5">
                {isAr ? settings.businessHoursAr : settings.businessHoursEn}
              </div>
            </div>
            <a
              href={`tel:${settings.phone}`}
              dir="ltr"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold tabular-nums"
            >
              <Phone className="w-3.5 h-3.5" />
              {settings.phone}
            </a>
          </div>
        </div>

        <div className="lg:col-span-6">
          <InquiryForm
            title={isAr ? 'أرسل طلب رحلتك أو عرض السعر' : 'Request a Tailored Travel Quote'}
            sourcePage="/"
          />
        </div>
      </RevealSection>
    </div>
  );
}
