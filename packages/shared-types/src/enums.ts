export enum LocaleCode {
  Ar = 'ar',
  En = 'en',
}

export enum PublicationStatus {
  Draft = 'Draft',
  Published = 'Published',
  Archived = 'Archived',
}

export enum ServiceCategoryType {
  Hotel = 'Hotel',
  Trip = 'Trip',
  CarRental = 'CarRental',
  Flight = 'Flight',
  General = 'General',
}

export enum InquiryStatus {
  New = 'New',
  Contacted = 'Contacted',
  InProgress = 'InProgress',
  WaitingForCustomer = 'WaitingForCustomer',
  Quoted = 'Quoted',
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Closed = 'Closed',
}

export enum BookingStatus {
  PendingReview = 'PendingReview',
  Quoted = 'Quoted',
  AwaitingSupplier = 'AwaitingSupplier',
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
}

export enum CabinClass {
  Economy = 'Economy',
  PremiumEconomy = 'PremiumEconomy',
  Business = 'Business',
  First = 'First',
}

export enum FlightTripType {
  RoundTrip = 'RoundTrip',
  OneWay = 'OneWay',
}

export enum TransmissionType {
  Automatic = 'Automatic',
  Manual = 'Manual',
}

export enum RoleName {
  SuperAdmin = 'Super Admin',
  Admin = 'Admin',
  Manager = 'Manager',
  SalesAgent = 'Sales Agent',
  ContentEditor = 'Content Editor',
  CustomerSupport = 'Customer Support',
}

export const PERMISSIONS = [
  'inquiries.read',
  'inquiries.update',
  'inquiries.assign',
  'inquiries.export',
  'bookings.read',
  'bookings.update',
  'customers.read',
  'customers.export',
  'hotels.create',
  'hotels.update',
  'hotels.delete',
  'trips.create',
  'trips.update',
  'trips.delete',
  'cars.manage',
  'offers.manage',
  'content.manage',
  'media.manage',
  'users.manage',
  'reports.read',
  'settings.manage',
] as const;

export type PermissionCode = (typeof PERMISSIONS)[number];
