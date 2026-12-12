import { AdnanToursApiClient } from '@adnan-tours/api-client';

const serverBaseUrl =
  process.env.API_INTERNAL_BASE_URL ??
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  'http://localhost:5080/api/v1';

const browserBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5080/api/v1';

export const serverApiClient = new AdnanToursApiClient({ baseUrl: serverBaseUrl });
export const browserApiClient = new AdnanToursApiClient({ baseUrl: browserBaseUrl });

export { ApiClientError } from '@adnan-tours/api-client';
