'use client';

import { useLocale, useTranslations } from 'next-intl';
import { MessageCircle } from 'lucide-react';
import { trackEvent } from '@/lib/analytics';

export function WhatsAppFloatingButton() {
  const t = useTranslations('nav');
  const locale = useLocale();
  const message =
    locale === 'ar'
      ? 'مرحباً عدنان تورز، أرغب في الاستفسار عن حجز سياحي.'
      : 'Hello Adnan Tours, I would like to inquire about a travel booking.';

  return (
    <a
      href={`https://wa.me/201114141014?text=${encodeURIComponent(message)}`}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackEvent('whatsapp_clicked', { location: 'floating_button' })}
      aria-label={t('whatsapp')}
      className="fixed bottom-5 end-5 z-30 inline-flex h-12 items-center gap-2 rounded-full bg-[#4C8C8A] px-4 text-sm font-medium text-white shadow-lg hover:bg-[#3e7573] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#10243A]"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      <span className="hidden sm:inline whitespace-nowrap">{t('whatsapp')}</span>
    </a>
  );
}
