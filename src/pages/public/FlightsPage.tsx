import React from 'react';
import { Clock, MessageCircle, Phone, Plane, ShieldCheck } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { Breadcrumbs, FlightInquiryForm } from '../../components/InquiryWidgets';
import { PageHeroBanner, RevealSection } from '../../components/MotionPrimitives';

export function FlightsPage() {
  const { locale, settings } = useApp();
  const isAr = locale === 'ar';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <Breadcrumbs
        items={[
          { label: isAr ? 'الرئيسية' : 'Home', to: '/' },
          { label: isAr ? 'حجوزات الطيران' : 'Flights' },
        ]}
      />

      <PageHeroBanner
        eyebrow={isAr ? 'مكتب تذاكر الطيران' : 'Flight Inquiry Desk'}
        title={isAr ? 'استفسارات وتذاكر الطيران' : 'Flight Tickets & Fare Verification'}
        description={
          isAr
            ? 'نلتزم بعدم عرض جداول رحلات أو أسعار غير حقيقية. عند إرسال بيانات رحلتك يقوم مختص الطيران بفحص خطوط الطيران الفعلية وتقديم أدق الخيارات المتاحة.'
            : 'We do not display fabricated airline schedules or speculative prices. Submit your travel dates and route, and our flight desk checks live carrier availability directly.'
        }
        imageSrc="/src/assets/images/hero_cairo_nile_1797077133866.jpg"
        imageAlt={isAr ? 'مكتب الطيران — عدنان تورز' : 'Flight Desk — Adnan Tours'}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <RevealSection className="lg:col-span-5 space-y-6">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[#4c8c8a]">
            <Plane className="w-4 h-4" />
            <span>{isAr ? 'تفاصيل الخدمة والضمانات' : 'Desk Policies & Support'}</span>
          </div>

          <div className="adnan-card bg-white dark:bg-[#10243a] p-5 space-y-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#5a636c] dark:text-[#b5c0cc]">
                <strong className="block text-sm text-[#10243a] dark:text-[#f7f4ed] mb-0.5">
                  {isAr ? 'تأكيد الأمتعة وشروط التذاكر' : 'Clear Fare & Baggage Rules'}
                </strong>
                {isAr
                  ? 'يشمل العرض المرسل من مكتبنا وزن الأمتعة المسموح، سياسة التعديل، ومواعيد الترانزيت الدقيقة قبل الإصدار.'
                  : 'Every written fare quote includes exact baggage allowances, transit windows, and reissue terms before ticketing.'}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#4c8c8a] shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed text-[#5a636c] dark:text-[#b5c0cc]">
                <strong className="block text-sm text-[#10243a] dark:text-[#f7f4ed] mb-0.5">
                  {isAr ? 'ساعات عمل المكتب' : 'Maadi Desk Hours'}
                </strong>
                {isAr ? settings.businessHoursAr : settings.businessHoursEn}
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <a
                href={`tel:${settings.phone}`}
                dir="ltr"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold tabular-nums"
              >
                <Phone className="w-3.5 h-3.5" />
                {settings.phone}
              </a>
              <a
                href={`https://wa.me/${settings.whatsAppNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#4c8c8a] text-xs font-bold"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#4c8c8a]" />
                {isAr ? 'واتساب مباشر' : 'WhatsApp'}
              </a>
            </div>
          </div>
        </RevealSection>

        <RevealSection delay={0.1} className="lg:col-span-7">
          <FlightInquiryForm />
        </RevealSection>
      </div>
    </div>
  );
}
