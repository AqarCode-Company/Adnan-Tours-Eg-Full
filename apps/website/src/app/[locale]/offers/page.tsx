import { serverApiClient } from '@/lib/api';
import type { OfferDto } from '@adnan-tours/shared-types';
import { OfferCard } from '@/components/ui/CatalogCards';
import { EmptyState } from '@/components/ui/States';

// ISR: offers are served from cache and refreshed in the background.
export const revalidate = 300;

export default async function OffersPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isRtl = locale === 'ar';

  let offers: OfferDto[] = [];
  try {
    offers = await serverApiClient.getPublicOffers();
  } catch {
    offers = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {isRtl ? 'العروض الترويجية' : 'Seasonal Offers'}
        </h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">
          {isRtl
            ? 'تُنشر العروض الموسمية المعتمدة هنا فور تفعيلها من قبل إدارة عدنان تورز.'
            : 'Verified seasonal offers appear here as published by the Adnan Tours desk.'}
        </p>
      </header>

      {offers.length === 0 ? (
        <EmptyState
          title={isRtl ? 'لا توجد عروض منشورة حالياً' : 'No active offers published yet'}
          description={
            isRtl
              ? 'يمكنك إرسال طلب سفر مخصص وسيتواصل معك مستشارونا بأفضل الترتيبات المتاحة.'
              : 'Send a tailored travel inquiry and our specialists will respond with verified options.'
          }
          ctaHref={`/${locale}/contact`}
          ctaLabel={isRtl ? 'تواصل معنا' : 'Request Custom Quote'}
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          {offers.map((offer) => (
            <OfferCard key={offer.id} item={offer} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
