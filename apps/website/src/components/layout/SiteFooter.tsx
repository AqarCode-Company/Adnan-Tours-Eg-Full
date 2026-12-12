'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';
import { ArrowUpRight, Clock, Cookie, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';
import { openCookiePreferences } from '@/components/ui/CookieConsentModal';

export function SiteFooter() {
  const t = useTranslations();
  const locale = useLocale();
  const pathname = usePathname();
  const otherLocale = locale === 'ar' ? 'en' : 'ar';
  const switchedPath = pathname.replace(/^\/(ar|en)/, `/${otherLocale}`) || `/${otherLocale}`;

  return (
    <footer className="border-t border-[#10243A]/15 dark:border-[#D9C8A7]/20 bg-[#10243A] text-[#F7F4ED]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-12">
        {/* Top Editorial Pre-Footer Strip */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 pb-10 border-b border-white/10">
          <div className="space-y-1.5">
            <h2 className="text-2xl font-bold tracking-tight text-[#F7F4ED]">
              {t('brand.name')}
            </h2>
            <p className="text-sm text-[#D9C8A7]">{t('brand.tagline')}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href="tel:01114141014"
              onClick={() => trackEvent('phone_clicked')}
              dir="ltr"
              className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2.5 text-xs font-semibold text-[#F7F4ED] tabular-nums hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              <Phone className="h-3.5 w-3.5 text-[#D9C8A7]" aria-hidden="true" />
              <span>01114141014</span>
            </a>
            <Link
              href={`/${locale}/contact`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#D9C8A7] px-5 py-2.5 text-xs font-semibold text-[#10243A] hover:bg-[#e3d6bc] transition-colors whitespace-nowrap"
            >
              <span>{t('nav.bookCta')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* 4-Column Multi-Section Grid */}
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Cairo Office */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9C8A7]">
              {t('footer.officeTitle')}
            </h3>
            <div className="space-y-2.5 text-sm text-[#F7F4ED]/80">
              <p className="flex items-start gap-2.5 leading-relaxed">
                <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#D9C8A7]" aria-hidden="true" />
                <span>{t('brand.address')}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#D9C8A7]" aria-hidden="true" />
                <span>{t('footer.hours')}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#D9C8A7]" aria-hidden="true" />
                <a
                  href="mailto:info@adnan-tours.com"
                  onClick={() => trackEvent('email_clicked')}
                  className="hover:text-white transition-colors"
                  dir="ltr"
                >
                  info@adnan-tours.com
                </a>
              </p>
              <p className="pt-1">
                <a
                  href="https://wa.me/201114141014"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_clicked', { location: 'footer' })}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#D9C8A7] hover:text-white transition-colors"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  <span>{t('nav.whatsapp')}</span>
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Travel Services */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9C8A7]">
              {t('footer.servicesTitle')}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F4ED]/80">
              <li><Link href={`/${locale}/hotels`} className="hover:text-white transition-colors">{t('nav.hotels')}</Link></li>
              <li><Link href={`/${locale}/trips`} className="hover:text-white transition-colors">{t('nav.trips')}</Link></li>
              <li><Link href={`/${locale}/cars`} className="hover:text-white transition-colors">{t('nav.cars')}</Link></li>
              <li><Link href={`/${locale}/flights`} className="hover:text-white transition-colors">{t('nav.flights')}</Link></li>
              <li><Link href={`/${locale}/offers`} className="hover:text-white transition-colors">{t('nav.offers')}</Link></li>
            </ul>
          </div>

          {/* Column 3: Explore */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9C8A7]">
              {t('footer.companyTitle')}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F4ED]/80">
              <li><Link href={`/${locale}/destinations`} className="hover:text-white transition-colors">{t('nav.destinations')}</Link></li>
              <li><Link href={`/${locale}/about`} className="hover:text-white transition-colors">{t('nav.about')}</Link></li>
              <li><Link href={`/${locale}/track`} className="hover:text-white transition-colors">{t('nav.trackCta')}</Link></li>
              <li><Link href={`/${locale}/contact`} className="hover:text-white transition-colors">{t('nav.contact')}</Link></li>
            </ul>
          </div>

          {/* Column 4: Legal & Preferences */}
          <div className="space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-[#D9C8A7]">
              {t('footer.legalTitle')}
            </h3>
            <ul className="space-y-2.5 text-sm text-[#F7F4ED]/80">
              <li><Link href={`/${locale}/privacy`} className="hover:text-white transition-colors">{t('footer.privacy')}</Link></li>
              <li><Link href={`/${locale}/terms`} className="hover:text-white transition-colors">{t('footer.terms')}</Link></li>
              <li>
                <button
                  type="button"
                  onClick={openCookiePreferences}
                  className="inline-flex items-center gap-2 text-start text-[#D9C8A7] hover:text-white transition-colors"
                >
                  <Cookie className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{t('footer.cookieSettings')}</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#F7F4ED]/65">
          <p>© {new Date().getFullYear()} {t('footer.rights')}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href={switchedPath} className="hover:text-white transition-colors">
              {t('nav.switchLang')}
            </Link>
            <span aria-hidden="true">·</span>
            <span dir="ltr">www.adnan-tours.com</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
