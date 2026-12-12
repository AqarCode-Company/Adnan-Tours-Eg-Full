/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider } from './lib/app-context';
import { matchParamRoute, useRouter } from './lib/router';
import { PublicLayout } from './components/PublicLayout';
import { EmptyState } from './components/InquiryWidgets';
import { HomePage } from './pages/public/HomePage';
import { HotelDetailPage, HotelsListPage } from './pages/public/HotelsPages';
import { TripDetailPage, TripsListPage } from './pages/public/TripsPages';
import { CarDetailPage, CarsListPage } from './pages/public/CarsPages';
import { FlightsPage } from './pages/public/FlightsPage';
import {
  AboutPage,
  CmsPolicyPage,
  ContactPage,
  DestinationsPage,
  OffersPage,
  TrackInquiryPage,
} from './pages/public/CatalogExtraPages';
import { LoginPage } from './pages/dashboard/LoginPage';
import { DashboardLayout } from './pages/dashboard/DashboardLayout';
import { DashboardOverviewPage } from './pages/dashboard/DashboardOverviewPage';
import {
  AdminBookingsPage,
  AdminCustomersPage,
  AdminInquiriesPage,
} from './pages/dashboard/DashboardOperationsPages';
import {
  AdminCarsPage,
  AdminHotelsPage,
  AdminOffersPage,
  AdminTripsPage,
} from './pages/dashboard/DashboardCatalogPages';
import {
  AdminCmsPage,
  AdminMediaPage,
  AdminReportsPage,
  AdminSettingsPage,
  AdminUsersPage,
} from './pages/dashboard/DashboardAdminPages';

function RouteView() {
  const { pathname } = useRouter();
  const cleanPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;

  if (cleanPath === '/dashboard/login') {
    return <LoginPage />;
  }

  if (cleanPath === '/dashboard' || cleanPath.startsWith('/dashboard/')) {
    let inner: React.ReactNode = <DashboardOverviewPage />;
    if (cleanPath === '/dashboard/inquiries') inner = <AdminInquiriesPage />;
    else if (cleanPath === '/dashboard/flights') inner = <AdminInquiriesPage forceServiceType="Flight" />;
    else if (cleanPath === '/dashboard/bookings') inner = <AdminBookingsPage />;
    else if (cleanPath === '/dashboard/customers') inner = <AdminCustomersPage />;
    else if (cleanPath === '/dashboard/hotels') inner = <AdminHotelsPage />;
    else if (cleanPath === '/dashboard/trips') inner = <AdminTripsPage />;
    else if (cleanPath === '/dashboard/cars') inner = <AdminCarsPage />;
    else if (cleanPath === '/dashboard/offers') inner = <AdminOffersPage />;
    else if (cleanPath === '/dashboard/cms') inner = <AdminCmsPage />;
    else if (cleanPath === '/dashboard/media') inner = <AdminMediaPage />;
    else if (cleanPath === '/dashboard/reports') inner = <AdminReportsPage />;
    else if (cleanPath === '/dashboard/users') inner = <AdminUsersPage />;
    else if (cleanPath === '/dashboard/settings') inner = <AdminSettingsPage />;

    return <DashboardLayout>{inner}</DashboardLayout>;
  }

  const hotelSlug = matchParamRoute(cleanPath, '/hotels');
  const tripSlug = matchParamRoute(cleanPath, '/trips');
  const carSlug = matchParamRoute(cleanPath, '/cars');

  let publicContent: React.ReactNode;
  if (cleanPath === '/') publicContent = <HomePage />;
  else if (cleanPath === '/hotels') publicContent = <HotelsListPage />;
  else if (hotelSlug) publicContent = <HotelDetailPage slug={hotelSlug} />;
  else if (cleanPath === '/trips') publicContent = <TripsListPage />;
  else if (tripSlug) publicContent = <TripDetailPage slug={tripSlug} />;
  else if (cleanPath === '/cars') publicContent = <CarsListPage />;
  else if (carSlug) publicContent = <CarDetailPage slug={carSlug} />;
  else if (cleanPath === '/flights') publicContent = <FlightsPage />;
  else if (cleanPath === '/destinations') publicContent = <DestinationsPage />;
  else if (cleanPath === '/offers') publicContent = <OffersPage />;
  else if (cleanPath === '/about') publicContent = <AboutPage />;
  else if (cleanPath === '/contact') publicContent = <ContactPage />;
  else if (cleanPath === '/track') publicContent = <TrackInquiryPage />;
  else if (cleanPath === '/privacy') publicContent = <CmsPolicyPage slug="privacy" />;
  else if (cleanPath === '/terms') publicContent = <CmsPolicyPage slug="terms" />;
  else {
    publicContent = (
      <div className="max-w-3xl mx-auto px-4 py-16">
        <EmptyState
          title="404 — Page Not Found"
          description="The requested page does not exist on Adnan Tours."
          actionLabel="Return Home"
          actionTo="/"
        />
      </div>
    );
  }

  return <PublicLayout>{publicContent}</PublicLayout>;
}

export default function App() {
  return (
    <AppProvider>
      <RouteView />
    </AppProvider>
  );
}
