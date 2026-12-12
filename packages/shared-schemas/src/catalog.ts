import { z } from 'zod';
import { PublicationStatus, TransmissionType } from '@adnan-tours/shared-types';

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const hotelUpsertSchema = z.object({
  slug: z.string().trim().regex(slugRegex, 'validation.slugInvalid').max(160),
  nameEn: z.string().trim().min(2).max(200),
  nameAr: z.string().trim().min(2).max(200),
  descriptionEn: z.string().trim().min(10).max(8000),
  descriptionAr: z.string().trim().min(10).max(8000),
  destinationId: z.string().uuid(),
  addressEn: z.string().trim().min(4).max(300),
  addressAr: z.string().trim().min(4).max(300),
  verifiedStarRating: z.coerce.number().int().min(1).max(5).optional().nullable(),
  startingPrice: z.coerce.number().nonnegative().optional().nullable(),
  currencyCode: z.string().trim().length(3).optional().nullable(),
  priceDisplayMode: z.enum(['InquiryOnly', 'StartingFrom']).default('InquiryOnly'),
  isFeatured: z.boolean().default(false),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.Draft),
});

export const tripUpsertSchema = z.object({
  slug: z.string().trim().regex(slugRegex, 'validation.slugInvalid').max(160),
  nameEn: z.string().trim().min(2).max(200),
  nameAr: z.string().trim().min(2).max(200),
  shortDescriptionEn: z.string().trim().min(10).max(500),
  shortDescriptionAr: z.string().trim().min(10).max(500),
  fullDescriptionEn: z.string().trim().min(10).max(12000),
  fullDescriptionAr: z.string().trim().min(10).max(12000),
  categoryId: z.string().uuid(),
  destinationId: z.string().uuid(),
  durationDays: z.coerce.number().int().min(1).max(90),
  departureLocationEn: z.string().trim().min(2).max(200),
  departureLocationAr: z.string().trim().min(2).max(200),
  price: z.coerce.number().nonnegative().optional().nullable(),
  discountPercent: z.coerce.number().min(0).max(90).optional().nullable(),
  currencyCode: z.string().trim().length(3).optional().nullable(),
  isFeatured: z.boolean().default(false),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.Draft),
});

export const carUpsertSchema = z.object({
  slug: z.string().trim().regex(slugRegex, 'validation.slugInvalid').max(160),
  make: z.string().trim().min(2).max(80),
  model: z.string().trim().min(1).max(80),
  year: z.coerce.number().int().min(2005).max(2030),
  categoryId: z.string().uuid(),
  transmission: z.nativeEnum(TransmissionType),
  passengerCapacity: z.coerce.number().int().min(1).max(55),
  luggageCapacity: z.coerce.number().int().min(0).max(50),
  fuelTypeEn: z.string().trim().min(2).max(50),
  fuelTypeAr: z.string().trim().min(2).max(50),
  dailyPrice: z.coerce.number().nonnegative().optional().nullable(),
  currencyCode: z.string().trim().length(3).optional().nullable(),
  isFeatured: z.boolean().default(false),
  status: z.nativeEnum(PublicationStatus).default(PublicationStatus.Draft),
});

export type HotelUpsertInput = z.infer<typeof hotelUpsertSchema>;
export type TripUpsertInput = z.infer<typeof tripUpsertSchema>;
export type CarUpsertInput = z.infer<typeof carUpsertSchema>;
