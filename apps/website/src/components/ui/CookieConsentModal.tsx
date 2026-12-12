'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { Cookie, SlidersHorizontal, X } from 'lucide-react';

interface CookiePreferences {
  essential: true;
  analytics: boolean;
  functional: boolean;
  updatedAt: string;
}

const PREFS_KEY = 'adnan_cookie_preferences';
const ANALYTICS_KEY = 'adnan_analytics_consent';
export const OPEN_COOKIE_SETTINGS_EVENT = 'adnan:open-cookie-settings';

export function openCookiePreferences() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
  }
}

export function CookieConsentModal() {
  const t = useTranslations('cookies');
  const tFooter = useTranslations('footer');
  const locale = useLocale();

  const [visible, setVisible] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [functionalEnabled, setFunctionalEnabled] = useState(true);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(PREFS_KEY);
      if (!stored) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(stored) as Partial<CookiePreferences>;
        setAnalyticsEnabled(Boolean(parsed.analytics));
        setFunctionalEnabled(parsed.functional ?? true);
      }
    } catch {
      setVisible(true);
    }

    const handleReopen = () => {
      setVisible(true);
      setCustomizeOpen(true);
    };

    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleReopen);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleReopen);
  }, []);

  const persistChoice = (analytics: boolean, functional: boolean) => {
    const prefs: CookiePreferences = {
      essential: true,
      analytics,
      functional,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    window.localStorage.setItem(ANALYTICS_KEY, analytics ? 'granted' : 'denied');
    setAnalyticsEnabled(analytics);
    setFunctionalEnabled(functional);
    setCustomizeOpen(false);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <aside
      role="dialog"
      aria-modal={customizeOpen}
      aria-label={t('title')}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,680px)] rounded-xl border border-[#10243A]/15 dark:border-[#D9C8A7]/25 bg-white/95 dark:bg-[#10243A]/95 text-[#252B31] dark:text-[#F7F4ED] backdrop-blur-md shadow-2xl transition-all"
    >
      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#10243A]/8 dark:bg-[#D9C8A7]/15 text-[#10243A] dark:text-[#D9C8A7]">
              <Cookie className="h-4 w-4" aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <h2 className="text-sm font-bold text-[#10243A] dark:text-[#F7F4ED]">
                {t('title')}
              </h2>
              <p className="text-xs leading-relaxed text-[#5A636C] dark:text-[#B5C0CC]">
                {t('description')}{' '}
                <Link
                  href={`/${locale}/privacy`}
                  className="font-medium text-[#4C8C8A] underline underline-offset-2 hover:opacity-80"
                >
                  {tFooter('privacy')}
                </Link>
              </p>
            </div>
          </div>

          {customizeOpen && (
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="Close"
              className="rounded-lg p-1.5 text-[#5A636C] dark:text-[#B5C0CC] hover:bg-[#10243A]/5 dark:hover:bg-white/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {customizeOpen && (
          <div className="space-y-2.5 border-t border-b border-[#10243A]/10 dark:border-white/10 py-3">
            {/* Essential */}
            <div className="flex items-start justify-between gap-4 rounded-lg bg-[#F7F4ED] dark:bg-[#0B1827] p-3">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                  {t('essentialTitle')}
                </p>
                <p className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC]">
                  {t('essentialDesc')}
                </p>
              </div>
              <span className="shrink-0 text-[11px] font-semibold text-[#4C8C8A] whitespace-nowrap">
                {t('alwaysActive')}
              </span>
            </div>

            {/* Analytics */}
            <div className="flex items-start justify-between gap-4 rounded-lg bg-[#F7F4ED] dark:bg-[#0B1827] p-3">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                  {t('analyticsTitle')}
                </p>
                <p className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC]">
                  {t('analyticsDesc')}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={analyticsEnabled}
                aria-label={t('analyticsTitle')}
                onClick={() => setAnalyticsEnabled((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  analyticsEnabled ? 'bg-[#4C8C8A]' : 'bg-[#10243A]/20 dark:bg-white/20'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    analyticsEnabled ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0.5 rtl:-translate-x-0.5'
                  }`}
                />
              </button>
            </div>

            {/* Functional */}
            <div className="flex items-start justify-between gap-4 rounded-lg bg-[#F7F4ED] dark:bg-[#0B1827] p-3">
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-[#10243A] dark:text-[#F7F4ED]">
                  {t('functionalTitle')}
                </p>
                <p className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC]">
                  {t('functionalDesc')}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={functionalEnabled}
                aria-label={t('functionalTitle')}
                onClick={() => setFunctionalEnabled((prev) => !prev)}
                className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                  functionalEnabled ? 'bg-[#4C8C8A]' : 'bg-[#10243A]/20 dark:bg-white/20'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    functionalEnabled ? 'translate-x-4 rtl:-translate-x-4' : 'translate-x-0.5 rtl:-translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCustomizeOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3 py-2 text-xs font-medium hover:border-[#4C8C8A] transition-colors whitespace-nowrap"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('customize')}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => persistChoice(false, false)}
              className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3.5 py-2 text-xs font-semibold hover:bg-[#10243A]/5 dark:hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              {t('rejectAll')}
            </button>
            {customizeOpen ? (
              <button
                type="button"
                onClick={() => persistChoice(analyticsEnabled, functionalEnabled)}
                className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A] hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {t('savePreferences')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => persistChoice(true, true)}
                className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A] hover:opacity-90 transition-opacity whitespace-nowrap"
              >
                {t('acceptAll')}
              </button>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
