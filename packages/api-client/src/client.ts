import type {
  AdminBookingDto,
  AdminCustomerDto,
  AdminInquiryDetailDto,
  AdminInquirySummaryDto,
  AuthUserDto,
  BusinessSettingsDto,
  CarDto,
  CreateFlightInquiryRequest,
  CreateInquiryRequest,
  DashboardSummaryDto,
  DestinationDto,
  FaqItemDto,
  HotelDto,
  InquiryStatus,
  InquirySubmissionResponse,
  LoginResponse,
  MediaAssetDto,
  OfferDto,
  PageContentDto,
  PagedResult,
  ProblemDetailsError,
  PublicInquiryStatusDto,
  TripDto,
} from '@adnan-tours/shared-types';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly problem: ProblemDetailsError;

  constructor(problem: ProblemDetailsError) {
    super(problem.detail ?? problem.title);
    this.name = 'ApiClientError';
    this.status = problem.status;
    this.problem = problem;
  }
}

export interface ApiClientConfig {
  baseUrl: string;
  getAccessToken?: () => string | null;
  onTokenRefreshed?: (response: LoginResponse | null) => void;
}

export class AdnanToursApiClient {
  private readonly baseUrl: string;
  private readonly getAccessToken?: () => string | null;
  private readonly onTokenRefreshed?: (response: LoginResponse | null) => void;
  /** In-flight refresh promise so concurrent 401s share a single refresh round-trip. */
  private refreshInFlight: Promise<boolean> | null = null;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
    this.getAccessToken = config.getAccessToken;
    this.onTokenRefreshed = config.onTokenRefreshed;
  }

  private async request<T>(
    path: string,
    init: RequestInit = {},
    allowRefresh = true,
  ): Promise<T> {
    const headers = new Headers(init.headers);
    if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    headers.set('X-Requested-With', 'AdnanToursWeb');

    const token = this.getAccessToken?.();
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${this.baseUrl}${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });

    if (response.status === 401 && allowRefresh && !path.startsWith('/auth/')) {
      const refreshed = await this.tryRefresh();
      if (refreshed) {
        return this.request<T>(path, init, false);
      }
    }

    if (!response.ok) {
      let problem: ProblemDetailsError = {
        title: response.statusText || 'Request Failed',
        status: response.status,
      };
      try {
        problem = (await response.json()) as ProblemDetailsError;
      } catch {
        // Ignore malformed non-JSON error body
      }
      throw new ApiClientError(problem);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return (await response.json()) as T;
  }

  private async tryRefresh(): Promise<boolean> {
    // Coalesce concurrent refresh attempts into one request (avoids a stampede
    // of /auth/refresh calls when several admin requests hit 401 at once).
    if (this.refreshInFlight) {
      return this.refreshInFlight;
    }

    this.refreshInFlight = (async () => {
      try {
        const res = await fetch(`${this.baseUrl}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'X-Requested-With': 'AdnanToursWeb' },
        });
        if (!res.ok) {
          this.onTokenRefreshed?.(null);
          return false;
        }
        const data = (await res.json()) as LoginResponse;
        this.onTokenRefreshed?.(data);
        return true;
      } catch {
        this.onTokenRefreshed?.(null);
        return false;
      }
    })();

    try {
      return await this.refreshInFlight;
    } finally {
      this.refreshInFlight = null;
    }
  }

  // Public Endpoints
  getPublicSettings = () => this.request<BusinessSettingsDto>('/public/settings');
  getPublicDestinations = () => this.request<DestinationDto[]>('/public/destinations');
  getPublicHotels = (params?: URLSearchParams) =>
    this.request<PagedResult<HotelDto>>(`/public/hotels${params ? `?${params.toString()}` : ''}`);
  getPublicHotelBySlug = (slug: string) =>
    this.request<HotelDto>(`/public/hotels/${encodeURIComponent(slug)}`);
  getPublicTrips = (params?: URLSearchParams) =>
    this.request<PagedResult<TripDto>>(`/public/trips${params ? `?${params.toString()}` : ''}`);
  getPublicTripBySlug = (slug: string) =>
    this.request<TripDto>(`/public/trips/${encodeURIComponent(slug)}`);
  getPublicCars = (params?: URLSearchParams) =>
    this.request<PagedResult<CarDto>>(`/public/cars${params ? `?${params.toString()}` : ''}`);
  getPublicCarBySlug = (slug: string) =>
    this.request<CarDto>(`/public/cars/${encodeURIComponent(slug)}`);
  getPublicContent = (slug: string) =>
    this.request<PageContentDto>(`/public/content/${encodeURIComponent(slug)}`);
  getPublicFaqs = () => this.request<FaqItemDto[]>('/public/faqs');
  getPublicOffers = () => this.request<OfferDto[]>('/public/offers');

  submitInquiry = (payload: CreateInquiryRequest) =>
    this.request<InquirySubmissionResponse>('/public/inquiries', {
      method: 'POST',
      headers: { 'Idempotency-Key': payload.idempotencyKey },
      body: JSON.stringify(payload),
    });

  submitFlightInquiry = (payload: CreateFlightInquiryRequest) =>
    this.request<InquirySubmissionResponse>('/public/flight-inquiries', {
      method: 'POST',
      headers: { 'Idempotency-Key': payload.idempotencyKey },
      body: JSON.stringify(payload),
    });

  getInquiryStatus = (reference: string) =>
    this.request<PublicInquiryStatusDto>(
      `/public/inquiries/${encodeURIComponent(reference)}/status`,
    );

  // Auth Endpoints
  login = (email: string, password: string) =>
    this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });

  logout = () =>
    this.request<void>('/auth/logout', {
      method: 'POST',
    });

  getMe = () => this.request<AuthUserDto>('/auth/me');

  // Admin Endpoints
  getDashboardSummary = () =>
    this.request<DashboardSummaryDto>('/admin/dashboard/summary');

  getAdminInquiries = (params?: URLSearchParams) =>
    this.request<PagedResult<AdminInquirySummaryDto>>(
      `/admin/inquiries${params ? `?${params.toString()}` : ''}`,
    );

  getAdminInquiryDetail = (id: string) =>
    this.request<AdminInquiryDetailDto>(`/admin/inquiries/${encodeURIComponent(id)}`);

  updateInquiryStatus = (id: string, status: InquiryStatus, reason?: string) =>
    this.request<void>(`/admin/inquiries/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    });

  addInquiryNote = (id: string, content: string, channel?: string) =>
    this.request<void>(`/admin/inquiries/${encodeURIComponent(id)}/notes`, {
      method: 'POST',
      body: JSON.stringify({ content, channel }),
    });

  assignInquiry = (id: string, assignedUserId: string) =>
    this.request<void>(`/admin/inquiries/${encodeURIComponent(id)}/assign`, {
      method: 'POST',
      body: JSON.stringify({ assignedUserId }),
    });

  getAdminBookings = (params?: URLSearchParams) =>
    this.request<PagedResult<AdminBookingDto>>(
      `/admin/bookings${params ? `?${params.toString()}` : ''}`,
    );

  getAdminCustomers = (params?: URLSearchParams) =>
    this.request<PagedResult<AdminCustomerDto>>(
      `/admin/customers${params ? `?${params.toString()}` : ''}`,
    );

  getAdminMedia = (params?: URLSearchParams) =>
    this.request<PagedResult<MediaAssetDto>>(
      `/admin/media${params ? `?${params.toString()}` : ''}`,
    );

  // Admin Catalog & Settings CRUD
  listAdminHotels = () => this.request<HotelDto[]>('/admin/catalog/hotels');
  createHotel = (payload: Partial<HotelDto>) =>
    this.request<HotelDto>('/admin/catalog/hotels', { method: 'POST', body: JSON.stringify(payload) });
  updateHotel = (id: string, payload: Partial<HotelDto>) =>
    this.request<void>(`/admin/catalog/hotels/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  archiveHotel = (id: string) =>
    this.request<void>(`/admin/catalog/hotels/${encodeURIComponent(id)}`, { method: 'DELETE' });

  listAdminTrips = () => this.request<TripDto[]>('/admin/catalog/trips');
  createTrip = (payload: Partial<TripDto>) =>
    this.request<TripDto>('/admin/catalog/trips', { method: 'POST', body: JSON.stringify(payload) });
  updateTrip = (id: string, payload: Partial<TripDto>) =>
    this.request<void>(`/admin/catalog/trips/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  archiveTrip = (id: string) =>
    this.request<void>(`/admin/catalog/trips/${encodeURIComponent(id)}`, { method: 'DELETE' });

  listAdminCars = () => this.request<CarDto[]>('/admin/catalog/cars');
  createCar = (payload: Partial<CarDto>) =>
    this.request<CarDto>('/admin/catalog/cars', { method: 'POST', body: JSON.stringify(payload) });
  updateCar = (id: string, payload: Partial<CarDto>) =>
    this.request<void>(`/admin/catalog/cars/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  archiveCar = (id: string) =>
    this.request<void>(`/admin/catalog/cars/${encodeURIComponent(id)}`, { method: 'DELETE' });

  listAdminOffers = () => this.request<OfferDto[]>('/admin/catalog/offers');
  createOffer = (payload: Partial<OfferDto>) =>
    this.request<OfferDto>('/admin/catalog/offers', { method: 'POST', body: JSON.stringify(payload) });
  updateOffer = (id: string, payload: Partial<OfferDto>) =>
    this.request<void>(`/admin/catalog/offers/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(payload) });
  archiveOffer = (id: string) =>
    this.request<void>(`/admin/catalog/offers/${encodeURIComponent(id)}`, { method: 'DELETE' });

  updateSettings = (payload: Partial<BusinessSettingsDto> & { socialLinksJson?: string }) =>
    this.request<void>('/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });

  getAdminActivityLogs = (page = 1, pageSize = 25) =>
    this.request<PagedResult<{ id: string; actorEmail: string; action: string; entityType: string; entityId?: string; createdAtUtc: string }>>(
      `/admin/activity-logs?page=${page}&pageSize=${pageSize}`,
    );
}

