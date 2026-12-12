import type { BookingStatus, InquiryStatus, PermissionCode, ServiceCategoryType } from './enums';

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface ProblemDetailsError {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  correlationId?: string;
  errors?: Record<string, string[]>;
}

export interface AuthUserDto {
  id: string;
  email: string;
  fullName: string;
  roles: string[];
  permissions: PermissionCode[];
}

export interface LoginResponse {
  accessToken: string;
  expiresAtUtc: string;
  user: AuthUserDto;
}

export interface DashboardSummaryDto {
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
  serviceDistribution: Array<{ serviceType: ServiceCategoryType; count: number }>;
  recentInquiries: AdminInquirySummaryDto[];
  recentActivity: Array<{
    id: string;
    actorEmail: string;
    action: string;
    entityType: string;
    occurredAtUtc: string;
  }>;
}

export interface AdminInquirySummaryDto {
  id: string;
  referenceNumber: string;
  customerId: string;
  customerName: string;
  phone: string;
  email: string;
  serviceType: ServiceCategoryType;
  destination?: string | null;
  status: InquiryStatus;
  assignedUserId?: string | null;
  assignedUserName?: string | null;
  followUpDateUtc?: string | null;
  createdAtUtc: string;
  updatedAtUtc: string;
}

export interface AdminInquiryDetailDto extends AdminInquirySummaryDto {
  countryCode: string;
  checkInDateUtc?: string | null;
  checkOutDateUtc?: string | null;
  adults: number;
  children: number;
  budgetAmount?: number | null;
  budgetCurrency?: string | null;
  message?: string | null;
  sourcePage: string;
  campaignAttribution?: string | null;
  notes: Array<{
    id: string;
    authorName: string;
    content: string;
    channel?: string | null;
    createdAtUtc: string;
  }>;
  statusHistory: Array<{
    id: string;
    fromStatus: InquiryStatus;
    toStatus: InquiryStatus;
    changedByName: string;
    reason?: string | null;
    changedAtUtc: string;
  }>;
}

export interface AdminBookingDto {
  id: string;
  referenceNumber: string;
  inquiryId: string;
  customerName: string;
  serviceType: ServiceCategoryType;
  status: BookingStatus;
  quotedAmount?: number | null;
  currencyCode?: string | null;
  travelStartUtc?: string | null;
  travelEndUtc?: string | null;
  supplierConfirmed: boolean;
  cancellationReason?: string | null;
  createdAtUtc: string;
}

export interface AdminCustomerDto {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  inquiryCount: number;
  bookingCount: number;
  createdAtUtc: string;
}
