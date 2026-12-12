export type Locale = 'ar' | 'en';

export interface BusinessSettings {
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
  defaultLocale: string;
  defaultCurrency: string;
  businessHoursEn: string;
  businessHoursAr: string;
  socialLinks: Record<string, string>;
  paymentEnabled: boolean;
  verifiedLatitude: number | null;
  verifiedLongitude: number | null;
}

export interface DestinationItem {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  countryEn: string;
  countryAr: string;
  summaryEn: string | null;
  summaryAr: string | null;
  coverImageUrl: string | null;
  isFeatured: boolean;
  status: string;
}

export interface HotelItem {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  destinationId: string | null;
  destinationNameEn: string;
  destinationNameAr: string;
  addressEn: string;
  addressAr: string;
  verifiedStarRating: number | null;
  latitude: number | null;
  longitude: number | null;
  roomSummaryEn: string | null;
  roomSummaryAr: string | null;
  priceDisplayMode: string;
  startingPrice: number | null;
  currencyCode: string | null;
  amenities: string[];
  images: string[];
  isFeatured: boolean;
  status: string;
}

export interface TripItem {
  id: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  shortDescriptionEn: string;
  shortDescriptionAr: string;
  fullDescriptionEn: string;
  fullDescriptionAr: string;
  categoryNameEn: string;
  categoryNameAr: string;
  destinationNameEn: string;
  destinationNameAr: string;
  durationDays: number;
  departureLocationEn: string;
  departureLocationAr: string;
  meetingPointEn: string | null;
  meetingPointAr: string | null;
  price: number | null;
  discountPercent: number | null;
  currencyCode: string | null;
  maxCapacity: number | null;
  itinerary: Array<{ day?: number; titleEn?: string; titleAr?: string; detailsEn?: string; detailsAr?: string }>;
  inclusions: string[];
  exclusions: string[];
  images: string[];
  isFeatured: boolean;
  status: string;
}

export interface CarItem {
  id: string;
  slug: string;
  make: string;
  model: string;
  year: number;
  categoryNameEn: string;
  categoryNameAr: string;
  transmission: string;
  passengerCapacity: number;
  luggageCapacity: number;
  fuelTypeEn: string;
  fuelTypeAr: string;
  dailyPrice: number | null;
  currencyCode: string | null;
  rentalConditionsEn: string | null;
  rentalConditionsAr: string | null;
  availabilityLabelEn: string | null;
  availabilityLabelAr: string | null;
  images: string[];
  isFeatured: boolean;
  status: string;
}

export interface OfferItem {
  id: string;
  slug: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  discountPercent: number | null;
  startsAtUtc: string;
  endsAtUtc: string;
  bannerImageUrl: string | null;
  isFeatured: boolean;
  status: string;
}

export interface FaqItem {
  id: string;
  questionEn: string;
  questionAr: string;
  answerEn: string;
  answerAr: string;
  sortOrder: number;
  isPublished: boolean;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  authorRoleEn: string | null;
  authorRoleAr: string | null;
  quoteEn: string;
  quoteAr: string;
  isVerified: boolean;
  isPublished: boolean;
}

export interface PageContentItem {
  slug: string;
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
  sections: Record<string, string>;
  updatedAtUtc: string;
}

export interface HomeDataPayload {
  settings: BusinessSettings;
  destinations: DestinationItem[];
  hotels: HotelItem[];
  trips: TripItem[];
  cars: CarItem[];
  offers: OfferItem[];
  faqs: FaqItem[];
  testimonials: TestimonialItem[];
}

export interface StaffUser {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: string[];
}

export interface InquiryListItem {
  id: string;
  referenceNumber: string;
  customerId: string;
  customerName: string;
  phone: string;
  email: string;
  serviceType: string;
  destination: string | null;
  flightDetails: Record<string, unknown> | null;
  status: string;
  assignedUserId: string | null;
  assignedUserName: string | null;
  followUpDateUtc: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface InquiryDetail extends InquiryListItem {
  countryCode: string;
  checkInDateUtc: string | null;
  checkOutDateUtc: string | null;
  adults: number;
  children: number;
  infants: number;
  rooms: number;
  budgetAmount: number | null;
  budgetCurrency: string | null;
  message: string | null;
  sourcePage: string;
  campaignAttribution: string | null;
  notes: Array<{ id: string; authorName: string; content: string; channel: string | null; createdAtUtc: string }>;
  statusHistory: Array<{
    id: string;
    fromStatus: string;
    toStatus: string;
    changedByName: string;
    reason: string | null;
    changedAtUtc: string;
  }>;
}

export interface BookingItem {
  id: string;
  referenceNumber: string;
  inquiryId: string;
  customerName: string;
  serviceType: string;
  status: string;
  quotedAmount: number | null;
  currencyCode: string | null;
  travelStartUtc: string | null;
  travelEndUtc: string | null;
  supplierConfirmed: boolean;
  supplierReference: string | null;
  cancellationReason: string | null;
  createdAtUtc: string;
}

export interface CustomerItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  inquiryCount: number;
  bookingCount: number;
  createdAtUtc: string;
}

export interface DashboardSummary {
  totalInquiries: number;
  newInquiries: number;
  inProgressInquiries: number;
  confirmedBookings: number;
  cancelledRequests: number;
  totalCustomers: number;
  publishedHotels: number;
  publishedTrips: number;
  activeCars: number;
  conversionRatePercent: number | null;
  inquiryTrends: Array<{ date: string; count: number }>;
  serviceDistribution: Array<{ serviceType: string; count: number }>;
  recentInquiries: InquiryListItem[];
  recentActivity: Array<{
    id: string;
    actorEmail: string;
    action: string;
    entityType: string;
    occurredAtUtc: string;
  }>;
}
