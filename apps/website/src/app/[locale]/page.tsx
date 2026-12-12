import { serverApiClient } from '@/lib/api';
import { HomeExperience } from '@/components/home/HomeExperience';
import type {
  CarDto,
  DestinationDto,
  FaqItemDto,
  HotelDto,
  TripDto,
} from '@adnan-tours/shared-types';

// ISR: home page content is served from cache and refreshed in the background.
export const revalidate = 300;

export default async function HomePage() {
  let destinations: DestinationDto[] = [];
  let hotels: HotelDto[] = [];
  let trips: TripDto[] = [];
  let cars: CarDto[] = [];
  let faqs: FaqItemDto[] = [];

  try {
    const [destRes, hotelRes, tripRes, carRes, faqRes] = await Promise.allSettled([
      serverApiClient.getPublicDestinations(),
      serverApiClient.getPublicHotels(new URLSearchParams({ pageSize: '3' })),
      serverApiClient.getPublicTrips(new URLSearchParams({ pageSize: '3' })),
      serverApiClient.getPublicCars(new URLSearchParams({ pageSize: '3' })),
      serverApiClient.getPublicFaqs(),
    ]);

    if (destRes.status === 'fulfilled') destinations = destRes.value;
    if (hotelRes.status === 'fulfilled') hotels = hotelRes.value.items;
    if (tripRes.status === 'fulfilled') trips = tripRes.value.items;
    if (carRes.status === 'fulfilled') cars = carRes.value.items;
    if (faqRes.status === 'fulfilled') faqs = faqRes.value;
  } catch {
    // Graceful SSR fallback when API is offline during static build
  }

  return (
    <HomeExperience
      destinations={destinations}
      hotels={hotels}
      trips={trips}
      cars={cars}
      faqs={faqs}
      testimonials={[]}
    />
  );
}
