import { getTranslations } from 'next-intl/server';
import { ServiceCategoryType } from '@adnan-tours/shared-types';
import { InquiryForm } from '@/components/forms/InquiryForm';

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8 grid gap-10 lg:grid-cols-5">
      <div className="lg:col-span-2 space-y-4">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">{t('nav.contact')}</h1>
        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-3 text-sm">
          <p className="font-semibold">{t('brand.name')}</p>
          <p className="text-[#5A636C] dark:text-[#B5C0CC]">{t('brand.address')}</p>
          <p dir="ltr" className="tabular-nums"><a href="tel:01114141014" className="underline">01114141014</a></p>
          <p dir="ltr"><a href="mailto:info@adnan-tours.com" className="underline">info@adnan-tours.com</a></p>
          <p>
            <a href="https://wa.me/201114141014" target="_blank" rel="noopener noreferrer" className="text-[#4C8C8A] font-semibold">
              {t('nav.whatsapp')}
            </a>
          </p>
        </div>
      </div>

      <div className="lg:col-span-3">
        <InquiryForm defaultServiceType={ServiceCategoryType.General} sourcePage={`/${locale}/contact`} />
      </div>
    </div>
  );
}
