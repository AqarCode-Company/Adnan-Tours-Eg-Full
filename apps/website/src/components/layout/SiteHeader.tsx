'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { motionPresets } from '@/lib/motion-presets';
import { trackEvent } from '@/lib/analytics';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher';

export function SiteHeader() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const otherLocale = locale === 'ar' ? 'en' : 'ar';
  const switchedPath = pathname.replace(/^\/(ar|en)/, `/${otherLocale}`) || `/${otherLocale}`;

  const primaryLinks = [
    { href: `/${locale}`, label: t('home') },
    { href: `/${locale}/hotels`, label: t('hotels') },
    { href: `/${locale}/trips`, label: t('trips') },
    { href: `/${locale}/cars`, label: t('cars') },
    { href: `/${locale}/flights`, label: t('flights') },
  ];

  const secondaryLinks = [
    { href: `/${locale}/about`, label: t('about') },
    { href: `/${locale}/contact`, label: t('contact') },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
        scrolled
          ? 'bg-[#F7F4ED]/95 dark:bg-[#0B1827]/95 backdrop-blur-md border-[#10243A]/10 dark:border-[#D9C8A7]/15'
          : 'bg-[#F7F4ED] dark:bg-[#0B1827] border-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Single clean wordmark */}
        <Link
          href={`/${locale}`}
          className="text-xl font-bold tracking-tight text-[#10243A] dark:text-[#F7F4ED] whitespace-nowrap shrink-0"
        >
          {locale === 'ar' ? 'عدنان تورز' : 'Adnan Tours'}
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#252B31]/80 dark:text-[#F7F4ED]/85">
          {primaryLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#4C8C8A] ${
                  active ? 'text-[#10243A] dark:text-[#D9C8A7] border-b border-[#4C8C8A]' : ''
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {secondaryLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors hover:text-[#4C8C8A] ${
                  active ? 'text-[#10243A] dark:text-[#D9C8A7] border-b border-[#4C8C8A]' : ''
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary action + compact accessible utilities */}
        <div className="flex items-center gap-2.5 shrink-0">
          <LanguageSwitcher
            href={switchedPath}
            label={t('switchLang')}
            onSwitch={() => trackEvent('language_switched', { to: otherLocale })}
          />

          <ThemeSwitcher label={t('toggleTheme')} />

          <Link
            href={`/${locale}/contact`}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
          >
            {t('bookCta')}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg lg:hidden text-[#10243A] dark:text-[#F7F4ED] hover:bg-[#10243A]/5"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={motionPresets.fadeIn}
            className="lg:hidden border-t border-[#10243A]/10 dark:border-white/10 bg-[#F7F4ED] dark:bg-[#0B1827] px-4 py-4 space-y-2"
          >
            {[...primaryLinks, ...secondaryLinks].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-[#10243A] dark:text-[#F7F4ED] hover:bg-[#10243A]/5 dark:hover:bg-white/5"
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#10243A]/10 dark:border-white/10">
              <Link
                href={switchedPath}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#4C8C8A]"
              >
                {t('switchLang')}
              </Link>
              <Link
                href={`/${locale}/contact`}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]"
              >
                {t('bookCta')}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
