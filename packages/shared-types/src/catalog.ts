import type { PublicationStatus, TransmissionType } from './enums';

export interface SeoMetadataDto {
  seoTitleEn?: string | null;
  seoTitleAr?: string | null;
  metaDescriptionEn?: string | null;
  metaDescriptionAr?: string | null;
  canonicalUrl?: string | null;
  ogImageUrl?: string | null;
  noIndex: boolean;
}

export interface MediaAssetDto {
  id: string;
  fileName: string;
  contentType: string;
  sizeBytes: number;
  url: string;
  category: string;
  altTextEn?: string | null;
  altTextAr?: string | null;
  createdAtUtc: string;
}

export interface DestinationDto {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  countryEn: string;
  countryAr: string;
  summaryEn?: string | null;
  summaryAr?: string | null;
  coverImageUrl?: string | null;
  isFeatured: boolean;
  status: PublicationStatus;
}

export interface HotelDto {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  destinationId: string;
  destinationNameEn: string;
  destinationNameAr: string;
  addressEn: string;
  addressAr: string;
  verifiedStarRating?: number | null;
  latitude?: number | null;
  longitude?: number | null;
  roomSummaryEn?: string | null;
  roomSummaryAr?: string | null;
  priceDisplayMode: 'InquiryOnly' | 'StartingFrom';
  startingPrice?: number | null;
  currencyCode?: string | null;
  amenities: Array<{ nameEn: string; nameAr: string }>;
  images: Array<{ url: string; altTextEn?: string | null; altTextAr?: string | null; sortOrder: number }>;
  isFeatured: boolean;
  status: PublicationStatus;
  seo: SeoMetadataDto;
}

export interface TripDto {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  shortDescriptionEn: string;
  shortDescriptionAr: string;
  fullDescriptionEn: string;
  fullDescriptionAr: string;
  categoryId: string;
  categoryNameEn: string;
  categoryNameAr: string;
  destinationId: string;
  destinationNameEn: string;
  destinationNameAr: string;
  durationDays: number;
  departureLocationEn: string;
  departureLocationAr: string;
  meetingPointEn?: string | null;
  meetingPointAr?: string | null;
  price?: number | null;
  discountPercent?: number | null;
  currencyCode?: string | null;
  maxCapacity?: number | null;
  itinerary: Array<{ dayNumber: number; titleEn: string; titleAr: string; descriptionEn: string; descriptionAr: string }>;
  inclusions: Array<{ textEn: string; textAr: string }>;
  exclusions: Array<{ textEn: string; textAr: string }>;
  departures: Array<{ departureDateUtc: string; returnDateUtc?: string | null; seatsLabel?: string | null }>;
  images: Array<{ url: string; altTextEn?: string | null; altTextAr?: string | null; sortOrder: number }>;
  isFeatured: boolean;
  status: PublicationStatus;
  seo: SeoMetadataDto;
}

export interface CarDto {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  categoryId: string;
  categoryNameEn: string;
  categoryNameAr: string;
  transmission: TransmissionType;
  passengerCapacity: number;
  luggageCapacity: number;
  fuelTypeEn: string;
  fuelTypeAr: string;
  dailyPrice?: number | null;
  currencyCode?: string | null;
  rentalConditionsEn?: string | null;
  rentalConditionsAr?: string | null;
  availabilityLabelEn?: string | null;
  availabilityLabelAr?: string | null;
  images: Array<{ url: string; altTextEn?: string | null; altTextAr?: string | null; sortOrder: number }>;
  isFeatured: boolean;
  status: PublicationStatus;
}

export interface FaqItemDto {
  id: string;
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface TestimonialDto {
  id: string;
  authorName: string;
  authorRoleEn?: string | null;
  authorRoleAr?: string | null;
  quoteEn: string;
  quoteAr: string;
  isVerified: boolean;
  isPublished: boolean;
}

export interface OfferDto {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  discountPercent?: number | null;
  startsAtUtc: string;
  endsAtUtc: string;
  bannerImageUrl?: string | null;
  isFeatured: boolean;
  status: PublicationStatus;
}

export interface BusinessSettingsDto {
  businessNameEn: string;
  businessNameAr: string;
  taglineEn: string;
  taglineAr: string;
  addressEn: string;
  addressAr: string;
  phone: string;
  whatsAppNumber: string;
  email: string;
  websiteUrl: string;
  defaultLocale: 'ar' | 'en';
  defaultCurrency: string;
  businessHoursEn?: string | null;
  businessHoursAr?: string | null;
  socialLinks: Record<string, string>;
  paymentEnabled: boolean;
  verifiedLatitude?: number | null;
  verifiedLongitude?: number | null;
}

export interface PageContentDto {
  slug: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  sectionsJson: string;
  seo: SeoMetadataDto;
  updatedAtUtc: string;
}
