import { describe, expect, it } from 'vitest';
import { inquirySchema, flightInquirySchema } from '@adnan-tours/shared-schemas';
import { CabinClass, FlightTripType, ServiceCategoryType } from '@adnan-tours/shared-types';

describe('Adnan Tours shared validation schemas', () => {
  it('accepts a valid hotel inquiry payload', () => {
    const parsed = inquirySchema.safeParse({
      customerName: 'Karim Fathy',
      countryCode: '+20',
      phone: '01114141014',
      email: 'karim@example.com',
      serviceType: ServiceCategoryType.Hotel,
      adults: 2,
      children: 0,
      sourcePage: '/ar/hotels',
      idempotencyKey: 'test-idem-key-123456',
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects round-trip flight inquiry missing return date', () => {
    const parsed = flightInquirySchema.safeParse({
      customerName: 'Mona Adel',
      countryCode: '+20',
      phone: '01114141014',
      email: 'mona@example.com',
      tripType: FlightTripType.RoundTrip,
      origin: 'CAI',
      destination: 'JED',
      departureDateUtc: new Date().toISOString(),
      adults: 1,
      children: 0,
      infants: 0,
      cabinClass: CabinClass.Economy,
      sourcePage: '/ar/flights',
      idempotencyKey: 'test-flight-key-123456',
    });
    expect(parsed.success).toBe(false);
  });
});
