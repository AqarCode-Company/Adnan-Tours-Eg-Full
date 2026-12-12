import { serverApiClient } from '@/lib/api';
import type { DestinationDto } from '@adnan-tours/shared-types';
import { DestinationCard } from '@/components/ui/CatalogCards';
import { EmptyState } from '@/components/ui/States';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

// ISR: destinations are served from cache and refreshed in the background.
export const revalidate = 3600;

export default async function DestinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isRtl = locale === 'ar';

  let destinations: DestinationDto[] = [];
  try {
    destinations = await serverApiClient.getPublicDestinations();
  } catch {
    destinations = [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <Breadcrumbs
        items={[
          { label: isRtl ? 'الرئيسية' : 'Home', href: `/${locale}` },
          { label: isRtl ? 'الوجهات السياحية' : 'Destinations' },
        ]}
      />

      <header className="space-y-2">
        <h1 className="text-3xl font-bold text-[#10243A] dark:text-[#F7F4ED]">
          {isRtl ? 'الوجهات السياحية' : 'Featured Destinations'}
        </h1>
        <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC] max-w-2xl">
          {isRtl
            ? 'الوجهات المعتمدة داخل مصر وخارجها تُحدث باستمرار عبر فريق عدنان تورز.'
            : 'Verified domestic and international travel destinations curated by the Adnan Tours desk.'}
        </p>
      </header>

      {destinations.length === 0 ? (
        <EmptyState
          title={isRtl ? 'لم تُضف وجهات منشورة بعد' : 'No published destinations yet'}
          description={
            isRtl
              ? 'أرسل طلب سفر مخصص لوجهتك وسيتولى فريقنا تنسيق الفنادق والطيران والرحلات.'
              : 'Send a custom travel inquiry for your preferred destination and our desk will tailor verified arrangements.'
          }
          ctaHref={`/${locale}/contact`}
          ctaLabel={isRtl ? 'تواصل معنا' : 'Request Custom Itinerary'}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => (
            <DestinationCard key={dest.id} item={dest} locale={locale} />
          ))}
        </div>
      )}
    </div>
  );
}
