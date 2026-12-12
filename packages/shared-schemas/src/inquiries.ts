import { z } from 'zod';
import { CabinClass, FlightTripType, ServiceCategoryType } from '@adnan-tours/shared-types';

const phoneRegex = /^[0-9+\-\s()]{7,20}$/;

export const inquirySchema = z
  .object({
    customerName: z.string().trim().min(2, 'validation.nameRequired').max(120),
    countryCode: z.string().trim().min(1).max(8).default('+20'),
    phone: z.string().trim().regex(phoneRegex, 'validation.phoneInvalid'),
    email: z.string().trim().email('validation.emailInvalid').max(256),
    serviceType: z.nativeEnum(ServiceCategoryType),
    targetItemId: z.string().uuid().optional().nullable(),
    destination: z.string().trim().max(160).optional().nullable(),
    checkInDateUtc: z.string().datetime().optional().nullable(),
    checkOutDateUtc: z.string().datetime().optional().nullable(),
    adults: z.coerce.number().int().min(1).max(50).default(1),
    children: z.coerce.number().int().min(0).max(50).default(0),
    rooms: z.coerce.number().int().min(1).max(20).optional().nullable(),
    budgetAmount: z.coerce.number().nonnegative().optional().nullable(),
    budgetCurrency: z.string().trim().length(3).optional().nullable(),
    message: z.string().trim().max(2000).optional().nullable(),
    sourcePage: z.string().trim().min(1).max(200),
    campaignAttribution: z.string().trim().max(120).optional().nullable(),
    idempotencyKey: z.string().min(12).max(128),
  })
  .refine(
    (data) => {
      if (!data.checkInDateUtc || !data.checkOutDateUtc) return true;
      return new Date(data.checkOutDateUtc) >= new Date(data.checkInDateUtc);
    },
    { message: 'validation.dateRangeInvalid', path: ['checkOutDateUtc'] },
  );

export const flightInquirySchema = z
  .object({
    customerName: z.string().trim().min(2, 'validation.nameRequired').max(120),
    countryCode: z.string().trim().min(1).max(8).default('+20'),
    phone: z.string().trim().regex(phoneRegex, 'validation.phoneInvalid'),
    email: z.string().trim().email('validation.emailInvalid').max(256),
    tripType: z.nativeEnum(FlightTripType),
    origin: z.string().trim().min(2, 'validation.originRequired').max(100),
    destination: z.string().trim().min(2, 'validation.destinationRequired').max(100),
    departureDateUtc: z.string().datetime('validation.departureDateRequired'),
    returnDateUtc: z.string().datetime().optional().nullable(),
    adults: z.coerce.number().int().min(1).max(20).default(1),
    children: z.coerce.number().int().min(0).max(20).default(0),
    infants: z.coerce.number().int().min(0).max(10).default(0),
    cabinClass: z.nativeEnum(CabinClass).default(CabinClass.Economy),
    additionalRequirements: z.string().trim().max(2000).optional().nullable(),
    sourcePage: z.string().trim().min(1).max(200),
    idempotencyKey: z.string().min(12).max(128),
  })
  .refine(
    (data) => {
      if (data.tripType === FlightTripType.RoundTrip && !data.returnDateUtc) return false;
      if (data.returnDateUtc) {
        return new Date(data.returnDateUtc) >= new Date(data.departureDateUtc);
      }
      return true;
    },
    { message: 'validation.returnDateInvalid', path: ['returnDateUtc'] },
  );

export type InquiryFormInput = z.infer<typeof inquirySchema>;
export type FlightInquiryFormInput = z.infer<typeof flightInquirySchema>;
