import type { Metadata } from 'next';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Cormorant_Garamond, IBM_Plex_Sans_Arabic, JetBrains_Mono, Plus_Jakarta_Sans } from 'next/font/google';
import { routing } from '@/i18n/routing';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { WhatsAppFloatingButton } from '@/components/layout/WhatsAppFloatingButton';
import { ToastProvider } from '@/components/ui/FeedbackOverlays';
import { CookieConsentModal } from '@/components/ui/CookieConsentModal';
import '../globals.css';

const plusJakarta = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-sans-en' });
const cormorant = Cormorant_Garamond({ subsets: ['latin'], weight: ['600', '700'], variable: '--font-display-en' });
const ibmArabic = IBM_Plex_Sans_Arabic({ subsets: ['arabic'], weight: ['400', '500', '600', '700'], variable: '--font-sans-ar' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono-data' });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isAr = locale === 'ar';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.adnan-tours.com';

  return {
    title: isAr
      ? 'عدنان تورز | بوابتك إلى مصر والعالم'
      : 'Adnan Tours | Your gateway to Egypt and beyond',
    description: isAr
      ? 'عدنان تورز في سرايات المعادي، القاهرة — حجوزات الفنادق، الرحلات والبرامج السياحية، تأجير السيارات، واستفسارات الطيران.'
      : 'Adnan Tours in Sarayat El Maadi, Cairo — Hotels, Trips & Tours, Car Rental, and Flight Inquiries.',
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        ar: `${siteUrl}/ar`,
        en: `${siteUrl}/en`,
      },
    },
    openGraph: {
      type: 'website',
      locale: isAr ? 'ar_EG' : 'en_US',
      siteName: isAr ? 'عدنان تورز' : 'Adnan Tours',
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!routing.locales.includes(locale as 'ar' | 'en')) {
    notFound();
  }

  const messages = await getMessages();
  const dir = locale === 'ar' ? 'rtl' : 'ltr';

  const travelAgencySchema = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: locale === 'ar' ? 'عدنان تورز' : 'Adnan Tours',
    url: 'https://www.adnan-tours.com/',
    telephone: '+201114141014',
    email: 'info@adnan-tours.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sarayat El Maadi, Street 5, Building 3B, Ground Floor',
      addressLocality: 'Cairo',
      addressCountry: 'EG',
    },
  };

  return (
    <html
      lang={locale}
      dir={dir}
      className={`${plusJakarta.variable} ${cormorant.variable} ${ibmArabic.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen flex flex-col antialiased bg-[#F7F4ED] text-[#252B31] dark:bg-[#0B1827] dark:text-[#F7F4ED]">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('adnan_theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(travelAgencySchema) }}
        />
        <NextIntlClientProvider messages={messages}>
          <ToastProvider>
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <WhatsAppFloatingButton />
            <CookieConsentModal />
          </ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
