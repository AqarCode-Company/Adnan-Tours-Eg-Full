import { getTranslations } from 'next-intl/server';
import { serverApiClient } from '@/lib/api';

// ISR: CMS content is served from cache and refreshed in the background.
export const revalidate = 3600;

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();
  const isRtl = locale === 'ar';

  let title = t('nav.about');
  let body = isRtl
    ? 'عدنان تورز شركة سياحة مقرها سرايات المعادي، القاهرة، مصر، متخصصة في حجوزات الفنادق، الرحلات والبرامج السياحية، تأجير السيارات، واستفسارات الطيران.'
    : 'Adnan Tours is a travel agency based in Sarayat El Maadi, Cairo, Egypt, coordinating hotel bookings, trips and tours, car rentals, and flight inquiries.';

  try {
    const content = await serverApiClient.getPublicContent('about');
    title = isRtl ? content.titleAr : content.titleEn;
    body = isRtl ? content.bodyAr : content.bodyEn;
  } catch {
    // Use factual defaults if API is unavailable
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
      <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{title}</h1>
      <p className="text-base leading-relaxed text-[#252B31]/85 dark:text-[#F7F4ED]/85">{body}</p>
      <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-2 text-sm">
        <p className="font-semibold">{t('brand.name')}</p>
        <p className="text-[#5A636C] dark:text-[#B5C0CC]">{t('brand.address')}</p>
        <p dir="ltr" className="tabular-nums">01114141014 · info@adnan-tours.com</p>
      </div>
    </div>
  );
}
