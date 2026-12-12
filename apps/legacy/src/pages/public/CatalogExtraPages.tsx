import React, { useEffect, useState } from 'react';
import { Clock, Mail, MapPin, MessageCircle, Phone, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../../lib/app-context';
import { AppLink, useRouter } from '../../lib/router';
import type { DestinationItem, OfferItem, PageContentItem } from '../../lib/types';
import { Breadcrumbs, EmptyState, InquiryForm, StatusBadge } from '../../components/InquiryWidgets';
import { InteractiveCard, PageHeroBanner, RevealSection, SPRING_SNAPPY, StaggerGrid, StaggerItem } from '../../components/MotionPrimitives';

export function DestinationsPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<DestinationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/public/destinations')
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'الوجهات' : 'Destinations' },
        ]}
      />
      <PageHeroBanner
        eyebrow={isAr ? 'اكتشف مصر والعالم' : 'Egypt & International Gateways'}
        title={isAr ? 'الوجهات السياحية' : 'Destinations'}
        description={
          isAr
            ? 'وجهات داخل مصر وخارجها ينسقها فريق عدنان تورز بالفنادق والبرامج والتنقلات.'
            : 'Destinations across Egypt and beyond supported by Adnan Tours hotel, tour, and transfer teams.'
        }
        imageSrc="/src/assets/images/dest_red_sea_1797077132649.jpg"
        imageAlt={isAr ? 'الوجهات السياحية — عدنان تورز' : 'Destinations — Adnan Tours'}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-64 rounded-2xl bg-[#10243a]/10 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6">
            <EmptyState
              title={isAr ? 'دليل الوجهات قيد النشر' : 'Destinations Being Published'}
              description={
                isAr
                  ? 'نستقبل طلبات السفر لجميع المحافظات المصرية والوجهات الدولية مباشرة عبر مستشارينا.'
                  : 'Submit any domestic or international destination directly for tailored availability and rate planning.'
              }
              actionLabel={isAr ? 'تواصل مع مستشار السفر' : 'Consult Our Desk'}
              actionTo="/contact"
            />
          </div>
          <div className="lg:col-span-6">
            <InquiryForm
              defaultServiceType="CustomPackage"
              sourcePage="/destinations"
              title={isAr ? 'استفسر عن أي وجهة سفر' : 'Inquire About Any Destination'}
            />
          </div>
        </div>
      ) : (
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {items.map((d) => (
            <StaggerItem key={d.id}>
              <InteractiveCard>
                <AppLink
                  to={`/hotels?destination=${encodeURIComponent(d.nameEn)}`}
                  className="group adnan-card bg-white dark:bg-[#10243a] p-3 flex flex-col"
                >
                  <div className="aspect-[16/10] rounded-xl bg-[#10243a]/10 overflow-hidden">
                    <img
                      src={d.coverImageUrl || '/src/assets/images/dest_red_sea_1797077132649.jpg'}
                      alt={isAr ? d.nameAr : d.nameEn}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-2.5 pt-4">
                    <div className="text-xs font-bold text-[#4c8c8a]">{isAr ? d.countryAr : d.countryEn}</div>
                    <h2 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
                      {isAr ? d.nameAr : d.nameEn}
                    </h2>
                    {(d.summaryAr || d.summaryEn) && (
                      <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-2">
                        {isAr ? d.summaryAr : d.summaryEn}
                      </p>
                    )}
                  </div>
                </AppLink>
              </InteractiveCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}

export function OffersPage() {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<OfferItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/v1/public/offers')
      .then((r) => r.json())
      .then((d) => setItems(Array.isArray(d) ? d : []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'العروض الموسمية' : 'Offers' },
        ]}
      />
      <PageHeroBanner
        eyebrow={isAr ? 'عروض معتمدة ومحدودة المدة' : 'Verified Promotions'}
        title={isAr ? 'العروض السياحية المتاحة' : 'Seasonal Travel Offers'}
        description={
          isAr
            ? 'باقات وعروض حقيقية محدثة مباشرة من موردينا بدون أي عروض وهمية.'
            : 'Authentic seasonal travel offers published directly by our Cairo desk.'
        }
        imageSrc="/src/assets/images/hotel_luxury_suite_1797077133870.jpg"
        imageAlt={isAr ? 'العروض السياحية — عدنان تورز' : 'Seasonal Travel Offers'}
      />

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((n) => (
            <div key={n} className="h-44 rounded-2xl bg-[#10243a]/10 dark:bg-white/5 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          title={isAr ? 'لا توجد حملات خصم نشطة في هذه اللحظة' : 'No Active Promotional Campaigns Right Now'}
          description={
            isAr
              ? 'يمكنك إرسال تفاصيل رحلتك ومواعيدك وسنوفر لك أفضل تسعير متاح مباشرة لدى الموردين.'
              : 'Submit your dates and group preferences and our desk will verify the lowest live supplier rates.'
          }
          actionLabel={isAr ? 'اطلب عرض سعر مخصص' : 'Request Custom Quote'}
          actionTo="/contact"
        />
      ) : (
        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {items.map((o) => (
            <StaggerItem key={o.id}>
              <InteractiveCard>
                <div className="adnan-card bg-white dark:bg-[#10243a] p-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
                      {isAr ? o.titleAr : o.titleEn}
                    </h2>
                    {o.discountPercent && (
                      <span className="px-2.5 py-1 rounded-md bg-[#4c8c8a] text-white text-xs font-bold tabular-nums">
                        {o.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] mt-3 leading-relaxed">
                    {isAr ? o.descriptionAr : o.descriptionEn}
                  </p>
                  <div className="mt-4 pt-4 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs">
                    <span className="tabular-nums text-[#5a636c] dark:text-[#b5c0cc]">
                      {isAr ? 'ساري حتى:' : 'Valid until:'} {new Date(o.endsAtUtc).toLocaleDateString()}
                    </span>
                    <AppLink to="/contact" className="font-bold text-[#4c8c8a] hover:underline">
                      {isAr ? 'طلب العرض' : 'Inquire Now'}
                    </AppLink>
                  </div>
                </div>
              </InteractiveCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}

export function AboutPage() {
  const { locale, settings } = useApp();
  const isAr = locale === 'ar';
  const [content, setContent] = useState<PageContentItem | null>(null);

  useEffect(() => {
    fetch('/api/v1/public/content/about')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setContent(d))
      .catch(() => {});
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'من نحن' : 'About' },
        ]}
      />

      <RevealSection className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        <div className="md:col-span-7 space-y-4">
          <span className="text-xs font-bold text-[#4c8c8a]">
            {isAr ? settings.businessNameAr : settings.businessNameEn}
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
            {content ? (isAr ? content.titleAr : content.titleEn) : isAr ? 'عن شركة عدنان تورز' : 'About Adnan Tours'}
          </h1>
          <p className="text-sm sm:text-base text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed whitespace-pre-line">
            {content
              ? isAr
                ? content.bodyAr
                : content.bodyEn
              : isAr
                ? 'تعمل شركة عدنان تورز من مقرها في سرايات المعادي بالقاهرة لتنسيق الفنادق والرحلات وتأجير السيارات والطيران بشفافية تامة.'
                : 'Adnan Tours operates from Sarayat El Maadi, Cairo, coordinating hotel stays, tours, car rentals, and flights with transparent verification.'}
          </p>
        </div>
        <div className="md:col-span-5">
          <img
            src="/src/assets/images/dest_luxor_temple_1797077133785.jpg"
            alt="Adnan Tours Egypt"
            referrerPolicy="no-referrer"
            className="w-full aspect-[4/3] rounded-2xl object-cover border border-[#10243a]/15 dark:border-[#d9c8a7]/20 shadow-lg"
          />
        </div>
      </RevealSection>

      {content?.sections && (content.sections.missionEn || content.sections.visionEn) && (
        <RevealSection className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="adnan-card bg-white dark:bg-[#10243a] p-6">
            <h2 className="text-sm font-bold text-[#4c8c8a] mb-2">
              {isAr ? 'رسالتنا' : 'Our Mission'}
            </h2>
            <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed">
              {isAr ? content.sections.missionAr : content.sections.missionEn}
            </p>
          </div>
          <div className="adnan-card bg-white dark:bg-[#10243a] p-6">
            <h2 className="text-sm font-bold text-[#4c8c8a] mb-2">
              {isAr ? 'رؤيتنا' : 'Our Vision'}
            </h2>
            <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed">
              {isAr ? content.sections.visionAr : content.sections.visionEn}
            </p>
          </div>
        </RevealSection>
      )}

      <RevealSection className="adnan-card bg-white dark:bg-[#10243a] p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1 text-xs">
          <div className="font-bold text-sm text-[#10243a] dark:text-[#f7f4ed]">
            {isAr ? 'بيانات المقر الرسمي' : 'Official Office Details'}
          </div>
          <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? settings.addressAr : settings.addressEn}</div>
          <div className="text-[#5a636c] dark:text-[#b5c0cc]" dir="ltr">
            {settings.phone} · {settings.email}
          </div>
        </div>
        <AppLink
          to="/contact"
          className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
        >
          {isAr ? 'تواصل معنا' : 'Contact Desk'}
        </AppLink>
      </RevealSection>
    </div>
  );
}

export function ContactPage() {
  const { locale, settings } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'تواصل معنا' : 'Contact' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <RevealSection className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-xs font-bold text-[#4c8c8a]">
              {isAr ? 'مكتب سرايات المعادي' : 'Maadi Cairo Office'}
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed] mt-1">
              {isAr ? 'تواصل مع عدنان تورز' : 'Contact Adnan Tours'}
            </h1>
            <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] mt-2 leading-relaxed">
              {isAr
                ? 'فريقنا جاهز لاستقبال استفسارات الفنادق والرحلات والسيارات والطيران.'
                : 'Reach our travel coordinators directly by form, phone, WhatsApp, or visit our Maadi desk.'}
            </p>
          </div>

          <div className="adnan-card bg-white dark:bg-[#10243a] p-6 space-y-4 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'العنوان' : 'Address'}</div>
                <div className="font-medium mt-0.5">{isAr ? settings.addressAr : settings.addressEn}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الهاتف' : 'Phone'}</div>
                <a href={`tel:${settings.phone}`} dir="ltr" className="font-bold tabular-nums hover:text-[#4c8c8a]">
                  {settings.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MessageCircle className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'واتساب' : 'WhatsApp'}</div>
                <a
                  href={`https://wa.me/${settings.whatsAppNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="font-bold tabular-nums text-[#4c8c8a] hover:underline"
                >
                  +{settings.whatsAppNumber}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'البريد الإلكتروني' : 'Email'}
                </div>
                <a href={`mailto:${settings.email}`} dir="ltr" className="font-medium hover:text-[#4c8c8a]">
                  {settings.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div>
                <div className="text-xs font-bold text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'ساعات العمل' : 'Business Hours'}
                </div>
                <div className="text-xs mt-0.5">{isAr ? settings.businessHoursAr : settings.businessHoursEn}</div>
              </div>
            </div>
          </div>
        </RevealSection>

        <RevealSection delay={0.1} className="lg:col-span-7">
          <InquiryForm
            sourcePage="/contact"
            title={isAr ? 'أرسل رسالتك أو طلب العرض' : 'Send an Inquiry or Quote Request'}
          />
        </RevealSection>
      </div>
    </div>
  );
}

export function TrackInquiryPage() {
  const { locale } = useApp();
  const { searchParams } = useRouter();
  const isAr = locale === 'ar';

  const [refInput, setRefInput] = useState(searchParams.get('ref') ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{
    referenceNumber: string;
    serviceType: string;
    destination: string | null;
    status: string;
    createdAtUtc: string;
    updatedAtUtc: string;
  } | null>(null);

  async function lookup(code: string) {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const res = await fetch(`/api/v1/public/inquiries/${encodeURIComponent(clean)}/status`);
      if (!res.ok) {
        setError(
          isAr
            ? 'لم يتم العثور على طلب بهذا الرقم المرجعي.'
            : 'No inquiry found matching that reference number.',
        );
        return;
      }
      setResult(await res.json());
    } catch {
      setError(isAr ? 'تعذر الاتصال بالخادم.' : 'Network error checking status.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initial = searchParams.get('ref');
    if (initial) void lookup(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'تتبع حالة الطلب' : 'Track Inquiry' },
        ]}
      />

      <RevealSection>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#10243a] dark:text-[#f7f4ed] mb-3">
          {isAr ? 'متابعة حالة طلب السفر' : 'Track Your Travel Inquiry'}
        </h1>
        <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] mb-6">
          {isAr
            ? 'أدخل رقم المرجع الخاص بك (مثل ADN-20261212-XXXXXX) للاطلاع على أحدث حالة.'
            : 'Enter your inquiry reference (e.g. ADN-20261212-XXXXXX) to view its current status.'}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void lookup(refInput);
          }}
          className="flex gap-2.5 mb-8"
        >
          <input
            type="text"
            dir="ltr"
            required
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            placeholder="ADN-20261212-..."
            className="flex-1 px-4 py-3 rounded-xl text-sm bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
          />
          <motion.button
            type="submit"
            disabled={loading}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SNAPPY}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-bold shadow-sm"
          >
            <Search className="w-4 h-4" />
            <span>{loading ? '...' : isAr ? 'بحث' : 'Check'}</span>
          </motion.button>
        </form>
      </RevealSection>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {result && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING_SNAPPY}
          className="adnan-card bg-white dark:bg-[#10243a] p-6 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 pb-4">
            <div>
              <div className="text-xs text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'رقم المرجع' : 'Reference'}</div>
              <div className="text-xl font-bold tabular-nums">{result.referenceNumber}</div>
            </div>
            <StatusBadge status={result.status} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الخدمة' : 'Service'}</div>
              <div className="font-bold mt-1">{result.serviceType}</div>
            </div>
            <div>
              <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'الوجهة' : 'Destination'}</div>
              <div className="font-bold mt-1">{result.destination || '—'}</div>
            </div>
            <div>
              <div className="text-[#5a636c] dark:text-[#b5c0cc]">{isAr ? 'آخر تحديث' : 'Last Updated'}</div>
              <div className="font-bold mt-1 tabular-nums">{new Date(result.updatedAtUtc).toLocaleString()}</div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function CmsPolicyPage({ slug }: { slug: 'privacy' | 'terms' }) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  const [content, setContent] = useState<PageContentItem | null>(null);

  useEffect(() => {
    fetch(`/api/v1/public/content/${slug}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setContent(d))
      .catch(() => {});
  }, [slug]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          {
            label: content
              ? isAr
                ? content.titleAr
                : content.titleEn
              : slug === 'privacy'
                ? isAr
                  ? 'سياسة الخصوصية'
                  : 'Privacy Policy'
                : isAr
                  ? 'الشروط والأحكام'
                  : 'Terms & Conditions',
          },
        ]}
      />

      <RevealSection className="adnan-card bg-white dark:bg-[#10243a] p-7 sm:p-10 space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {content ? (isAr ? content.titleAr : content.titleEn) : slug}
        </h1>
        {content ? (
          <p className="text-sm sm:text-base leading-relaxed text-[#5a636c] dark:text-[#b5c0cc] whitespace-pre-line">
            {isAr ? content.bodyAr : content.bodyEn}
          </p>
        ) : (
          <div className="space-y-3 animate-pulse pt-2">
            <div className="h-4 w-3/4 rounded-lg bg-[#10243a]/10 dark:bg-white/10" />
            <div className="h-4 w-full rounded-lg bg-[#10243a]/10 dark:bg-white/10" />
            <div className="h-4 w-5/6 rounded-lg bg-[#10243a]/10 dark:bg-white/10" />
          </div>
        )}
      </RevealSection>
    </div>
  );
}
