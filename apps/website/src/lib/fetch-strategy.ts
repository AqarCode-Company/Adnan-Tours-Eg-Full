import { cache } from 'react';
import type { HotelDto, TripDto, CarDto } from '@adnan-tours/shared-types';
import { serverApiClient } from './api';

/**
 * Server-side data-fetching strategy for the public catalog.
 *
 * Performance notes:
 * - Pages use ISR (`revalidate` in each page file) instead of `force-dynamic`,
 *   so HTML is served from cache and revalidated in the background instead of
 *   blocking every request on the API being reachable.
 * - These helpers wrap fetches in React's `cache()` so multiple components
 *   rendering the same entity within one request share a single round-trip
 *   (dedupe), while the ISR layer handles cross-request caching.
 * - Failures are swallowed with an empty-result fallback so a transient API
 *   outage degrades gracefully to an empty page rather than a 500.
 */

export const CATALOG_PAGE_SIZE = 60;

const listParams = () => new URLSearchParams({ pageSize: String(CATALOG_PAGE_SIZE) });

async function safeList<T>(p: Promise<{ items: T[] }>): Promise<T[]> {
  try {
    const res = await p;
    return res.items;
  } catch {
    return [];
  }
}

async function safeDetail<T>(p: Promise<T>): Promise<T | null> {
  try {
    return await p;
  } catch {
    return null;
  }
}

export const getHotels = cache(() =>
  safeList<HotelDto>(serverApiClient.getPublicHotels(listParams())),
);

export const getTrips = cache(() =>
  safeList<TripDto>(serverApiClient.getPublicTrips(listParams())),
);

export const getCars = cache(() =>
  safeList<CarDto>(serverApiClient.getPublicCars(listParams())),
);

export const getHotelBySlug = cache((slug: string) =>
  safeDetail(serverApiClient.getPublicHotelBySlug(slug)),
);

export const getTripBySlug = cache((slug: string) =>
  safeDetail(serverApiClient.getPublicTripBySlug(slug)),
);

export const getCarBySlug = cache((slug: string) =>
  safeDetail(serverApiClient.getPublicCarBySlug(slug)),
);
