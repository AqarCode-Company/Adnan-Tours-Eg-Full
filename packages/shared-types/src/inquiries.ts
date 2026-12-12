import type { CabinClass, FlightTripType, InquiryStatus, ServiceCategoryType } from './enums';

export interface CreateInquiryRequest {
  customerName: string;
  countryCode: string;
  phone: string;
  email: string;
  serviceType: ServiceCategoryType;
  targetItemId?: string | null;
  destination?: string | null;
  checkInDateUtc?: string | null;
  checkOutDateUtc?: string | null;
  adults: number;
  children: number;
  rooms?: number | null;
  budgetAmount?: number | null;
  budgetCurrency?: string | null;
  message?: string | null;
  sourcePage: string;
  campaignAttribution?: string | null;
  idempotencyKey: string;
}

export interface CreateFlightInquiryRequest {
  customerName: string;
  countryCode: string;
  phone: string;
  email: string;
  tripType: FlightTripType;
  origin: string;
  destination: string;
  departureDateUtc: string;
  returnDateUtc?: string | null;
  adults: number;
  children: number;
  infants: number;
  cabinClass: CabinClass;
  additionalRequirements?: string | null;
  sourcePage: string;
  idempotencyKey: string;
}

export interface InquirySubmissionResponse {
  referenceNumber: string;
  serviceType: ServiceCategoryType;
  status: InquiryStatus;
  createdAtUtc: string;
  duplicateDetected: boolean;
}

export interface PublicInquiryStatusDto {
  referenceNumber: string;
  serviceType: ServiceCategoryType;
  status: InquiryStatus;
  createdAtUtc: string;
  updatedAtUtc: string;
}
