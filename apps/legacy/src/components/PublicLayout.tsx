import React, { useEffect, useState, type ReactNode } from 'react';
import {
  Clock,
  Globe,
  Lock,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../lib/app-context';
import { AppLink, useRouter } from '../lib/router';
import { BrandWordmark, ThemeToggleSwitch } from './InquiryWidgets';
import { EASE_LUXURY, PageTransition, ScrollProgressBar, SPRING_SNAPPY } from './MotionPrimitives';
import { WhatsAppWidget } from './WhatsAppWidget';

interface CookiePrefs {
  essential: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
}

function CookieConsentModal() {
  const { locale, cookieModalOpen, setCookieModalOpen, pushToast } = useApp();
  const isAr = locale === 'ar';

  const [bannerVisible, setBannerVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [functional, setFunctional] = useState(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('adnan_cookie_preferences');
      if (!saved) {
        setBannerVisible(true);
      } else {
        const parsed = JSON.parse(saved) as Partial<CookiePrefs>;
        setAnalytics(Boolean(parsed.analytics));
        setFunctional(parsed.functional ?? true);
      }
    } catch {
      setBannerVisible(true);
    }
  }, []);

  useEffect(() => {
    if (cookieModalOpen) {
      setBannerVisible(true);
      setShowCustomize(true);
    }
  }, [cookieModalOpen]);

  function savePreferences(nextAnalytics: boolean, nextFunctional: boolean) {
    const payload: CookiePrefs = {
      essential: true,
      analytics: nextAnalytics,
      functional: nextFunctional,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem('adnan_cookie_preferences', JSON.stringify(payload));
      localStorage.setItem('adnan_analytics_consent', String(nextAnalytics));
    } catch {
      // ignore
    }
    setAnalytics(nextAnalytics);
    setFunctional(nextFunctional);
    setBannerVisible(false);
    setShowCustomize(false);
    setCookieModalOpen(false);
    pushToast('info', isAr ? 'تم حفظ تفضيلات ملفات تعريف الارتباط.' : 'Cookie preferences saved.');
  }

  return (
    <AnimatePresence>
      {(bannerVisible || cookieModalOpen) && (
        <motion.div
          role="dialog"
          aria-modal="false"
          aria-label={isAr ? 'إدارة ملفات تعريف الارتباط' : 'Cookie Preferences'}
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 24, scale: 0.97 }}
          transition={SPRING_SNAPPY}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[75] w-[calc(100%-1.5rem)] max-w-2xl rounded-2xl bg-white/95 dark:bg-[#10243a]/95 backdrop-blur-lg border border-[#10243a]/15 dark:border-[#d9c8a7]/25 shadow-2xl p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/10 dark:border-[#d9c8a7]/20 flex items-center justify-center shrink-0 text-[#4c8c8a]">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-[#10243a] dark:text-[#f7f4ed]">
                  {isAr ? 'ملفات تعريف الارتباط والخصوصية' : 'Privacy & Cookie Preferences'}
                </h4>
                <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1 leading-relaxed">
                  {isAr
                    ? 'نستخدم ملفات تعريف ارتباط أساسية لتشغيل الموقع وحفظ اللغة والمظهر. يمكنك تخصيص تفضيلات التحليلات أو قبولها جميعاً.'
                    : 'We use essential cookies to keep navigation, language, and theme preferences working properly. Customize optional preferences anytime.'}
                </p>
              </div>
            </div>
            {cookieModalOpen && (
              <button
                type="button"
                aria-label="Close"
                onClick={() => {
                  setCookieModalOpen(false);
                  setShowCustomize(false);
                  setBannerVisible(false);
                }}
                className="p-1.5 rounded-lg text-[#5a636c] hover:text-[#10243a] dark:hover:text-[#f7f4ed]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <AnimatePresence initial={false}>
            {showCustomize && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22, ease: EASE_LUXURY }}
                className="overflow-hidden"
              >
                <div className="mt-4 pt-4 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 space-y-3">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-xs font-semibold text-[#10243a] dark:text-[#f7f4ed]">
                        {isAr ? 'ملفات أساسية (مطلوبة دائماً)' : 'Essential Storage (Always Active)'}
                      </div>
                      <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc]">
                        {isAr ? 'حفظ اللغة، المظهر، وأمان الجلسات.' : 'Maintains language, theme, and session security.'}
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-[#4c8c8a]">{isAr ? 'مفعّل' : 'Active'}</span>
                  </div>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-semibold text-[#10243a] dark:text-[#f7f4ed]">
                        {isAr ? 'تفضيلات تجربة السفر' : 'Functional Preferences'}
                      </div>
                      <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc]">
                        {isAr ? 'تذكر تفضيلات العرض والفلاتر.' : 'Remembers filter and display preferences.'}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={functional}
                      onChange={(e) => setFunctional(e.target.checked)}
                      className="w-4 h-4 accent-[#4c8c8a]"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="text-xs font-semibold text-[#10243a] dark:text-[#f7f4ed]">
                        {isAr ? 'تحليلات الأداء الاختيارية' : 'Optional Analytics'}
                      </div>
                      <div className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc]">
                        {isAr ? 'تساعدنا على تحسين تجربة تصفح الوجهات.' : 'Helps us understand page performance without selling data.'}
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={analytics}
                      onChange={(e) => setAnalytics(e.target.checked)}
                      className="w-4 h-4 accent-[#4c8c8a]"
                    />
                  </label>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={() => setShowCustomize((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5a636c] dark:text-[#b5c0cc] hover:text-[#10243a] dark:hover:text-[#d9c8a7]"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              {showCustomize ? (isAr ? 'إخفاء التفاصيل' : 'Hide Details') : isAr ? 'تخصيص' : 'Customize'}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => savePreferences(false, false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#10243a]/20 dark:border-[#d9c8a7]/25 hover:border-[#4c8c8a]"
              >
                {isAr ? 'الضروري فقط' : 'Essential Only'}
              </button>
              {showCustomize ? (
                <button
                  type="button"
                  onClick={() => savePreferences(analytics, functional)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a]"
                >
                  {isAr ? 'حفظ الاختيارات' : 'Save Preferences'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => savePreferences(true, true)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a]"
                >
                  {isAr ? 'قبول الكل' : 'Accept All'}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  const { locale, toggleLocale, settings, setCookieModalOpen } = useApp();
  const { pathname } = useRouter();
  const isAr = locale === 'ar';
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', labelAr: 'الرئيسية', labelEn: 'Home' },
    { to: '/hotels', labelAr: 'الفنادق', labelEn: 'Hotels' },
    { to: '/trips', labelAr: 'الرحلات', labelEn: 'Trips' },
    { to: '/cars', labelAr: 'السيارات', labelEn: 'Car Rental' },
    { to: '/flights', labelAr: 'الطيران', labelEn: 'Flights' },
    { to: '/about', labelAr: 'من نحن', labelEn: 'About' },
    { to: '/contact', labelAr: 'تواصل معنا', labelEn: 'Contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ed] dark:bg-[#0b1827] text-[#252b31] dark:text-[#f7f4ed]">
      <ScrollProgressBar />

      {/* Sticky Glassmorphic Editorial Header */}
      <header className="sticky top-0 z-50 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-[#f7f4ed]/90 dark:bg-[#0b1827]/90 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <AppLink to="/" className="shrink-0">
            <BrandWordmark />
          </AppLink>

          <nav aria-label="Primary" className="hidden lg:flex items-center gap-6">
            {navItems.map((item) => {
              const active = item.to === '/' ? pathname === '/' : pathname.startsWith(item.to);
              return (
                <AppLink
                  key={item.to}
                  to={item.to}
                  className={`relative text-sm font-semibold whitespace-nowrap shrink-0 transition-colors py-1.5 ${
                    active
                      ? 'text-[#10243a] dark:text-[#d9c8a7]'
                      : 'text-[#5a636c] dark:text-[#b5c0cc] hover:text-[#10243a] dark:hover:text-[#f7f4ed]'
                  }`}
                >
                  {isAr ? item.labelAr : item.labelEn}
                  {active && (
                    <motion.span
                      layoutId="public-nav-underline"
                      transition={SPRING_SNAPPY}
                      className="absolute bottom-0 inset-x-0 h-0.5 rounded-full bg-[#4c8c8a]"
                    />
                  )}
                </AppLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#10243a]/15 dark:border-[#d9c8a7]/25 bg-white/85 dark:bg-[#0f2034] hover:border-[#4c8c8a] transition-colors whitespace-nowrap"
            >
              <Globe className="w-3.5 h-3.5 text-[#4c8c8a]" />
              <span>{isAr ? 'English' : 'العربية'}</span>
            </button>

            <ThemeToggleSwitch className="hidden sm:inline-flex" />

            <AppLink
              to="/contact"
              className="hidden sm:inline-flex items-center px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold whitespace-nowrap shadow-sm hover:opacity-90 transition-opacity"
            >
              {isAr ? 'اطلب عرض سعر' : 'Request Quote'}
            </AppLink>

            <button
              type="button"
              aria-label={isAr ? 'فتح القائمة' : 'Open menu'}
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden p-2 rounded-xl border border-[#10243a]/15 dark:border-[#d9c8a7]/25"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: EASE_LUXURY }}
              className="lg:hidden overflow-hidden border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white dark:bg-[#10243a]"
            >
              <div className="px-4 py-4 space-y-1.5">
                {navItems.map((item) => (
                  <AppLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827]"
                  >
                    {isAr ? item.labelAr : item.labelEn}
                  </AppLink>
                ))}
                <AppLink
                  to="/track"
                  onClick={() => setMobileOpen(false)}
                  className="block px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#4c8c8a]"
                >
                  {isAr ? 'متابعة حالة الطلب' : 'Track Inquiry'}
                </AppLink>
                <div className="pt-2.5 flex items-center justify-between border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15">
                  <ThemeToggleSwitch />
                  <AppLink
                    to="/contact"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold"
                  >
                    {isAr ? 'اطلب عرض سعر' : 'Request Quote'}
                  </AppLink>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        <PageTransition routeKey={pathname}>{children}</PageTransition>
      </main>

      {/* Pre-Footer Cairo Desk Strip + Multi-Column Rounded Footer */}
      <footer className="mt-20 border-t border-[#10243a]/15 dark:border-[#d9c8a7]/15 bg-[#10243a] text-[#f7f4ed]">
        <div className="border-b border-white/10 bg-[#0b1827]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-[#d9c8a7]">
                {isAr ? 'مكتب الحجز المباشر — المعادي' : 'Direct Travel Desk — Maadi, Cairo'}
              </div>
              <p className="text-sm text-white/85 mt-1">
                {isAr
                  ? 'هل تفضل التحدث مع مستشار سفر مباشرة لتنسيق الفنادق أو البرامج أو الطيران؟'
                  : 'Prefer speaking directly with a Cairo specialist for hotels, tours, cars, or flights?'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <a
                href={`tel:${settings.phone}`}
                dir="ltr"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-white/20 text-xs font-bold hover:border-[#d9c8a7] tabular-nums transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#d9c8a7]" />
                {settings.phone}
              </a>
              <a
                href={`https://wa.me/${settings.whatsAppNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#4c8c8a] text-white text-xs font-bold hover:opacity-95 transition-opacity"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {isAr ? 'واتساب مباشر' : 'WhatsApp Desk'}
              </a>
              <AppLink
                to="/track"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#d9c8a7] text-[#10243a] text-xs font-bold hover:bg-[#e5d7bb] transition-colors"
              >
                {isAr ? 'تتبع طلبك' : 'Track Inquiry'}
              </AppLink>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="space-y-4">
            <div className="font-display text-2xl font-bold text-[#d9c8a7]">
              {isAr ? settings.businessNameAr : settings.businessNameEn}
            </div>
            <p className="text-xs text-white/75 leading-relaxed">
              {isAr ? settings.taglineAr : settings.taglineEn}
            </p>
            <div className="space-y-2.5 text-xs text-white/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#d9c8a7] shrink-0 mt-0.5" />
                <span>{isAr ? settings.addressAr : settings.addressEn}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#d9c8a7] shrink-0" />
                <a href={`mailto:${settings.email}`} dir="ltr" className="hover:text-[#d9c8a7]">
                  {settings.email}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#d9c8a7] shrink-0" />
                <span>{isAr ? settings.businessHoursAr : settings.businessHoursEn}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#d9c8a7] mb-4">
              {isAr ? 'خدمات السفر' : 'Travel Services'}
            </h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <AppLink to="/hotels" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'حجوزات الفنادق المعتمدة' : 'Hotel Reservations'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/trips" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'الرحلات والبرامج السياحية' : 'Trips & Guided Tours'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/cars" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'تأجير السيارات والتنقلات' : 'Car Rental & Transfers'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/flights" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'استفسارات وتذاكر الطيران' : 'Flight Desk Inquiries'}
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#d9c8a7] mb-4">
              {isAr ? 'استكشف' : 'Explore'}
            </h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <AppLink to="/destinations" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'الوجهات السياحية' : 'Destinations'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/offers" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'العروض المتاحة' : 'Seasonal Offers'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/track" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'متابعة حالة الاستفسار' : 'Track Inquiry Status'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/about" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'عن عدنان تورز' : 'About Adnan Tours'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/dashboard" className="inline-flex items-center gap-1.5 text-[#d9c8a7] hover:underline">
                  <Lock className="w-3 h-3" />
                  {isAr ? 'بوابة إدارة الفريق' : 'Staff Admin Portal'}
                </AppLink>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-[#d9c8a7] mb-4">
              {isAr ? 'السياسات والشفافية' : 'Governance'}
            </h4>
            <ul className="space-y-2.5 text-xs text-white/80">
              <li>
                <AppLink to="/privacy" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/terms" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'الشروط والأحكام' : 'Terms & Conditions'}
                </AppLink>
              </li>
              <li>
                <AppLink to="/contact" className="hover:text-[#d9c8a7] transition-colors">
                  {isAr ? 'تقديم شكوى أو استفسار' : 'Support & Contact'}
                </AppLink>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setCookieModalOpen(true)}
                  className="hover:text-[#d9c8a7] transition-colors underline underline-offset-4"
                >
                  {isAr ? 'إعدادات ملفات تعريف الارتباط' : 'Cookie Settings'}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-white/65">
            <span>
              © {new Date().getFullYear()} {isAr ? settings.businessNameAr : settings.businessNameEn} —{' '}
              {isAr ? 'سرايات المعادي، القاهرة، مصر' : 'Sarayat El Maadi, Cairo, Egypt'}
            </span>
            <span>
              {isAr
                ? 'تأكيد الحجز يتم فقط بعد المراجعة المباشرة لتوافر الموردين.'
                : 'Reservations are confirmed strictly upon live supplier verification.'}
            </span>
          </div>
        </div>
      </footer>

      {/* Floating Interactive WhatsApp Chat Widget */}
      <WhatsAppWidget />

      <CookieConsentModal />
    </div>
  );
}
