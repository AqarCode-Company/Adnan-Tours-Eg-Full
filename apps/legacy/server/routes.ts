import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express, { type Request, type Response } from 'express';
import { db, hashPassword, UPLOAD_ROOT, verifyPassword } from './db.ts';
import {
  requireAuth,
  requirePermission,
  ROLE_PERMISSIONS,
  signAccessToken,
  type AuthedRequest,
} from './auth.ts';

const router = express.Router();

const INQUIRY_STATUSES = [
  'New',
  'Contacted',
  'InProgress',
  'WaitingForCustomer',
  'Quoted',
  'Confirmed',
  'Cancelled',
  'Closed',
] as const;

const PUBLICATION_STATUSES = ['Draft', 'Published', 'Archived'] as const;

const publicRateWindow = new Map<string, { count: number; resetAt: number }>();

function checkPublicRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = publicRateWindow.get(ip);
  if (!entry || now > entry.resetAt) {
    publicRateWindow.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= 25) return false;
  entry.count += 1;
  return true;
}

function makeSlug(raw: string, fallbackPrefix: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return cleaned || `${fallbackPrefix}-${Date.now().toString(36)}`;
}

function safeCsvCell(value: unknown): string {
  const s = String(value ?? '');
  const neutralized = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
  return `"${neutralized.replace(/"/g, '""')}"`;
}

function generateReferenceNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomHex = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ADN-${datePart}-${randomHex}`;
}

function logActivity(actorEmail: string, action: string, entityType: string, entityId?: string): void {
  db.prepare(`
    INSERT INTO activity_logs (id, actor_email, action, entity_type, entity_id, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(crypto.randomUUID(), actorEmail, action, entityType, entityId ?? null, new Date().toISOString());
}

function mapHotel(r: Record<string, unknown>) {
  return {
    id: r.id,
    slug: r.slug,
    nameEn: r.name_en,
    nameAr: r.name_ar,
    descriptionEn: r.description_en,
    descriptionAr: r.description_ar,
    destinationId: r.destination_id,
    destinationNameEn: r.destination_name_en,
    destinationNameAr: r.destination_name_ar,
    addressEn: r.address_en,
    addressAr: r.address_ar,
    verifiedStarRating: r.verified_star_rating,
    latitude: r.latitude,
    longitude: r.longitude,
    roomSummaryEn: r.room_summary_en,
    roomSummaryAr: r.room_summary_ar,
    priceDisplayMode: r.price_display_mode,
    startingPrice: r.starting_price,
    currencyCode: r.currency_code,
    amenities: JSON.parse(String(r.amenities_json || '[]')),
    images: JSON.parse(String(r.images_json || '[]')),
    seo: JSON.parse(String(r.seo_json || '{}')),
    isFeatured: Boolean(r.is_featured),
    status: r.status,
  };
}

function mapTrip(r: Record<string, unknown>) {
  return {
    id: r.id,
    slug: r.slug,
    nameEn: r.name_en,
    nameAr: r.name_ar,
    shortDescriptionEn: r.short_description_en,
    shortDescriptionAr: r.short_description_ar,
    fullDescriptionEn: r.full_description_en,
    fullDescriptionAr: r.full_description_ar,
    categoryNameEn: r.category_name_en,
    categoryNameAr: r.category_name_ar,
    destinationId: r.destination_id,
    destinationNameEn: r.destination_name_en,
    destinationNameAr: r.destination_name_ar,
    durationDays: r.duration_days,
    departureLocationEn: r.departure_location_en,
    departureLocationAr: r.departure_location_ar,
    meetingPointEn: r.meeting_point_en,
    meetingPointAr: r.meeting_point_ar,
    price: r.price,
    discountPercent: r.discount_percent,
    currencyCode: r.currency_code,
    maxCapacity: r.max_capacity,
    itinerary: JSON.parse(String(r.itinerary_json || '[]')),
    inclusions: JSON.parse(String(r.inclusions_json || '[]')),
    exclusions: JSON.parse(String(r.exclusions_json || '[]')),
    departures: JSON.parse(String(r.departures_json || '[]')),
    images: JSON.parse(String(r.images_json || '[]')),
    seo: JSON.parse(String(r.seo_json || '{}')),
    isFeatured: Boolean(r.is_featured),
    status: r.status,
  };
}

function mapCar(r: Record<string, unknown>) {
  return {
    id: r.id,
    slug: r.slug,
    make: r.make,
    model: r.model,
    year: r.year,
    categoryNameEn: r.category_name_en,
    categoryNameAr: r.category_name_ar,
    transmission: r.transmission,
    passengerCapacity: r.passenger_capacity,
    luggageCapacity: r.luggage_capacity,
    fuelTypeEn: r.fuel_type_en,
    fuelTypeAr: r.fuel_type_ar,
    dailyPrice: r.daily_price,
    currencyCode: r.currency_code,
    rentalConditionsEn: r.rental_conditions_en,
    rentalConditionsAr: r.rental_conditions_ar,
    availabilityLabelEn: r.availability_label_en,
    availabilityLabelAr: r.availability_label_ar,
    images: JSON.parse(String(r.images_json || '[]')),
    isFeatured: Boolean(r.is_featured),
    status: r.status,
  };
}

function mapOffer(r: Record<string, unknown>) {
  return {
    id: r.id,
    slug: r.slug,
    titleEn: r.title_en,
    titleAr: r.title_ar,
    descriptionEn: r.description_en,
    descriptionAr: r.description_ar,
    discountPercent: r.discount_percent,
    startsAtUtc: r.starts_at,
    endsAtUtc: r.ends_at,
    bannerImageUrl: r.banner_image_url,
    isFeatured: Boolean(r.is_featured),
    status: r.status,
  };
}

function mapSettings(r: Record<string, unknown> | undefined) {
  if (!r) return null;
  return {
    businessNameEn: r.business_name_en,
    businessNameAr: r.business_name_ar,
    taglineEn: r.tagline_en,
    taglineAr: r.tagline_ar,
    addressEn: r.address_en,
    addressAr: r.address_ar,
    phone: r.phone,
    whatsAppNumber: r.whatsapp_number,
    email: r.email,
    websiteUrl: r.website_url,
    defaultLocale: r.default_locale,
    defaultCurrency: r.default_currency,
    businessHoursEn: r.business_hours_en,
    businessHoursAr: r.business_hours_ar,
    socialLinks: JSON.parse(String(r.social_links_json || '{}')),
    paymentEnabled: Boolean(r.payment_enabled),
    verifiedLatitude: r.verified_latitude,
    verifiedLongitude: r.verified_longitude,
  };
}

router.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', database: 'sqlite', timestamp: new Date().toISOString() });
});

// ======================== AUTH & BOOTSTRAP ========================
router.get('/auth/bootstrap-status', (_req: Request, res: Response) => {
  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM staff_users').get() as { cnt: number };
  res.json({ needsSetup: countRow.cnt === 0 });
});

router.post('/auth/bootstrap-admin', (req: Request, res: Response) => {
  const countRow = db.prepare('SELECT COUNT(*) as cnt FROM staff_users').get() as { cnt: number };
  if (countRow.cnt > 0) {
    res.status(409).json({
      title: 'Already Initialized',
      status: 409,
      detail: 'An administrator account already exists. Sign in with your credentials.',
    });
    return;
  }

  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const fullName = String(req.body?.fullName ?? '').trim();
  const password = String(req.body?.password ?? '');

  if (!email.includes('@') || fullName.length < 2 || password.length < 8) {
    res.status(400).json({
      title: 'Invalid Setup Details',
      status: 400,
      detail: 'Provide a valid email, full name, and a password of at least 8 characters.',
    });
    return;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO staff_users (id, email, full_name, role, password_hash, is_active, failed_attempts, created_at, updated_at)
    VALUES (?, ?, ?, 'Super Admin', ?, 1, 0, ?, ?)
  `).run(id, email, fullName, hashPassword(password), now, now);

  logActivity(email, 'SuperAdminClaimed', 'StaffUser', id);

  const token = signAccessToken({ id, email, role: 'Super Admin' });
  res.status(201).json({
    ...token,
    user: {
      id,
      email,
      fullName,
      roles: ['Super Admin'],
      permissions: [...ROLE_PERMISSIONS['Super Admin']],
    },
  });
});

router.post('/auth/login', (req: Request, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const password = String(req.body?.password ?? '');

  if (!email || !password) {
    res.status(400).json({ title: 'Bad Request', status: 400, detail: 'Email and password are required.' });
    return;
  }

  const user = db.prepare('SELECT * FROM staff_users WHERE email = ?').get(email) as
    | {
        id: string;
        email: string;
        full_name: string;
        role: string;
        password_hash: string;
        is_active: number;
        failed_attempts: number;
        locked_until: string | null;
      }
    | undefined;

  if (!user || user.is_active !== 1) {
    res.status(401).json({ title: 'Unauthorized', status: 401, detail: 'Invalid email or password.' });
    return;
  }

  if (user.locked_until && new Date(user.locked_until).getTime() > Date.now()) {
    res.status(429).json({
      title: 'Account Locked',
      status: 429,
      detail: 'Too many failed login attempts. Try again in a few minutes.',
    });
    return;
  }

  if (!verifyPassword(password, user.password_hash)) {
    const nextFailed = user.failed_attempts + 1;
    const lockedUntil = nextFailed >= 5 ? new Date(Date.now() + 10 * 60_000).toISOString() : null;
    db.prepare('UPDATE staff_users SET failed_attempts = ?, locked_until = ?, updated_at = ? WHERE id = ?').run(
      nextFailed,
      lockedUntil,
      new Date().toISOString(),
      user.id,
    );
    res.status(401).json({ title: 'Unauthorized', status: 401, detail: 'Invalid email or password.' });
    return;
  }

  db.prepare('UPDATE staff_users SET failed_attempts = 0, locked_until = NULL, updated_at = ? WHERE id = ?').run(
    new Date().toISOString(),
    user.id,
  );

  const token = signAccessToken({ id: user.id, email: user.email, role: user.role });
  logActivity(user.email, 'StaffSignedIn', 'StaffUser', user.id);

  res.json({
    ...token,
    user: {
      id: user.id,
      email: user.email,
      fullName: user.full_name,
      roles: [user.role],
      permissions: [...(ROLE_PERMISSIONS[user.role] ?? [])],
    },
  });
});

router.get('/auth/me', requireAuth, (req: AuthedRequest, res: Response) => {
  res.json(req.staffUser);
});

router.post('/auth/logout', (_req: Request, res: Response) => {
  res.status(204).end();
});

// ======================== PUBLIC ENDPOINTS ========================
router.get('/public/settings', (_req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM business_settings WHERE id = 1').get() as Record<string, unknown> | undefined;
  res.json(mapSettings(row));
});

router.get('/public/home', (_req: Request, res: Response) => {
  const now = new Date().toISOString();
  const settings = mapSettings(db.prepare('SELECT * FROM business_settings WHERE id = 1').get() as Record<string, unknown>);
  const destinations = (
    db
      .prepare("SELECT * FROM destinations WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, name_en ASC LIMIT 6")
      .all() as Array<Record<string, unknown>>
  ).map((d) => ({
    id: d.id,
    slug: d.slug,
    nameEn: d.name_en,
    nameAr: d.name_ar,
    countryEn: d.country_en,
    countryAr: d.country_ar,
    summaryEn: d.summary_en,
    summaryAr: d.summary_ar,
    coverImageUrl: d.cover_image_url,
    isFeatured: Boolean(d.is_featured),
    status: d.status,
  }));

  const hotels = (
    db
      .prepare("SELECT * FROM hotels WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, updated_at DESC LIMIT 6")
      .all() as Array<Record<string, unknown>>
  ).map(mapHotel);

  const trips = (
    db
      .prepare("SELECT * FROM trips WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, updated_at DESC LIMIT 6")
      .all() as Array<Record<string, unknown>>
  ).map(mapTrip);

  const cars = (
    db
      .prepare("SELECT * FROM cars WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, updated_at DESC LIMIT 6")
      .all() as Array<Record<string, unknown>>
  ).map(mapCar);

  const offers = (
    db
      .prepare("SELECT * FROM offers WHERE is_deleted = 0 AND status = 'Published' AND ends_at >= ? ORDER BY is_featured DESC LIMIT 4")
      .all(now) as Array<Record<string, unknown>>
  ).map(mapOffer);

  const faqs = (
    db.prepare('SELECT * FROM faq_items WHERE is_published = 1 ORDER BY sort_order ASC').all() as Array<Record<string, unknown>>
  ).map((f) => ({
    id: f.id,
    questionEn: f.question_en,
    questionAr: f.question_ar,
    answerEn: f.answer_en,
    answerAr: f.answer_ar,
    sortOrder: f.sort_order,
    isPublished: Boolean(f.is_published),
  }));

  const testimonials = (
    db
      .prepare('SELECT * FROM testimonials WHERE is_published = 1 AND is_verified = 1 ORDER BY created_at DESC')
      .all() as Array<Record<string, unknown>>
  ).map((t) => ({
    id: t.id,
    authorName: t.author_name,
    authorRoleEn: t.author_role_en,
    authorRoleAr: t.author_role_ar,
    quoteEn: t.quote_en,
    quoteAr: t.quote_ar,
    isVerified: Boolean(t.is_verified),
    isPublished: Boolean(t.is_published),
  }));

  res.json({ settings, destinations, hotels, trips, cars, offers, faqs, testimonials });
});

router.get('/public/destinations', (_req: Request, res: Response) => {
  const rows = db
    .prepare("SELECT * FROM destinations WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, name_en ASC")
    .all() as Array<Record<string, unknown>>;
  res.json(
    rows.map((d) => ({
      id: d.id,
      slug: d.slug,
      nameEn: d.name_en,
      nameAr: d.name_ar,
      countryEn: d.country_en,
      countryAr: d.country_ar,
      summaryEn: d.summary_en,
      summaryAr: d.summary_ar,
      coverImageUrl: d.cover_image_url,
      isFeatured: Boolean(d.is_featured),
      status: d.status,
    })),
  );
});

router.get('/public/hotels', (req: Request, res: Response) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const dest = String(req.query.destination ?? '').trim().toLowerCase();
  const rows = (
    db
      .prepare("SELECT * FROM hotels WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, updated_at DESC")
      .all() as Array<Record<string, unknown>>
  )
    .map(mapHotel)
    .filter((h) => {
      if (dest && !String(h.destinationNameEn).toLowerCase().includes(dest) && !String(h.destinationNameAr).includes(dest)) {
        return false;
      }
      if (q) {
        const hay = `${h.nameEn} ${h.nameAr} ${h.addressEn} ${h.addressAr} ${h.destinationNameEn}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  res.json({ items: rows, page: 1, pageSize: rows.length || 12, totalCount: rows.length, totalPages: 1 });
});

router.get('/public/hotels/:slug', (req: Request, res: Response) => {
  const row = db
    .prepare("SELECT * FROM hotels WHERE slug = ? AND is_deleted = 0 AND status = 'Published'")
    .get(req.params.slug) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }
  res.json(mapHotel(row));
});

router.get('/public/trips', (req: Request, res: Response) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const maxDays = Number(req.query.maxDays ?? 0);
  const rows = (
    db
      .prepare("SELECT * FROM trips WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, updated_at DESC")
      .all() as Array<Record<string, unknown>>
  )
    .map(mapTrip)
    .filter((t) => {
      if (maxDays > 0 && Number(t.durationDays) > maxDays) return false;
      if (q) {
        const hay = `${t.nameEn} ${t.nameAr} ${t.destinationNameEn} ${t.categoryNameEn}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  res.json({ items: rows, page: 1, pageSize: rows.length || 12, totalCount: rows.length, totalPages: 1 });
});

router.get('/public/trips/:slug', (req: Request, res: Response) => {
  const row = db
    .prepare("SELECT * FROM trips WHERE slug = ? AND is_deleted = 0 AND status = 'Published'")
    .get(req.params.slug) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }
  res.json(mapTrip(row));
});

router.get('/public/cars', (req: Request, res: Response) => {
  const transmission = String(req.query.transmission ?? '').trim();
  const minSeats = Number(req.query.minSeats ?? 0);
  const rows = (
    db
      .prepare("SELECT * FROM cars WHERE is_deleted = 0 AND status = 'Published' ORDER BY is_featured DESC, updated_at DESC")
      .all() as Array<Record<string, unknown>>
  )
    .map(mapCar)
    .filter((c) => {
      if (transmission && c.transmission !== transmission) return false;
      if (minSeats > 0 && Number(c.passengerCapacity) < minSeats) return false;
      return true;
    });
  res.json({ items: rows, page: 1, pageSize: rows.length || 12, totalCount: rows.length, totalPages: 1 });
});

router.get('/public/cars/:slug', (req: Request, res: Response) => {
  const row = db
    .prepare("SELECT * FROM cars WHERE slug = ? AND is_deleted = 0 AND status = 'Published'")
    .get(req.params.slug) as Record<string, unknown> | undefined;
  if (!row) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }
  res.json(mapCar(row));
});

router.get('/public/offers', (_req: Request, res: Response) => {
  const now = new Date().toISOString();
  const rows = (
    db
      .prepare("SELECT * FROM offers WHERE is_deleted = 0 AND status = 'Published' AND ends_at >= ? ORDER BY is_featured DESC, ends_at ASC")
      .all(now) as Array<Record<string, unknown>>
  ).map(mapOffer);
  res.json(rows);
});

router.get('/public/faqs', (_req: Request, res: Response) => {
  const rows = db.prepare('SELECT * FROM faq_items WHERE is_published = 1 ORDER BY sort_order ASC').all() as Array<
    Record<string, unknown>
  >;
  res.json(
    rows.map((f) => ({
      id: f.id,
      questionEn: f.question_en,
      questionAr: f.question_ar,
      answerEn: f.answer_en,
      answerAr: f.answer_ar,
      sortOrder: f.sort_order,
      isPublished: Boolean(f.is_published),
    })),
  );
});

router.get('/public/content/:slug', (req: Request, res: Response) => {
  const row = db.prepare('SELECT * FROM page_contents WHERE slug = ?').get(req.params.slug) as
    | Record<string, unknown>
    | undefined;
  if (!row) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }
  res.json({
    slug: row.slug,
    titleEn: row.title_en,
    titleAr: row.title_ar,
    bodyEn: row.body_en,
    bodyAr: row.body_ar,
    sections: JSON.parse(String(row.sections_json || '{}')),
    seo: JSON.parse(String(row.seo_json || '{}')),
    updatedAtUtc: row.updated_at,
  });
});

function createInquiryTransaction(
  req: Request,
  serviceTypeOverride?: string,
  flightDetails?: Record<string, unknown>,
) {
  const idempotencyKey =
    String(req.header('Idempotency-Key') ?? req.body?.idempotencyKey ?? '').trim() || null;

  if (idempotencyKey) {
    const existing = db
      .prepare('SELECT reference_number, status, created_at FROM inquiries WHERE idempotency_key = ?')
      .get(idempotencyKey) as { reference_number: string; status: string; created_at: string } | undefined;
    if (existing) {
      return {
        referenceNumber: existing.reference_number,
        status: existing.status,
        createdAtUtc: existing.created_at,
        deduplicated: true,
      };
    }
  }

  const fullName = String(req.body?.customerName ?? '').trim();
  const phone = String(req.body?.phone ?? '').trim();
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const countryCode = String(req.body?.countryCode ?? '+20').trim() || '+20';
  const serviceType = serviceTypeOverride ?? String(req.body?.serviceType ?? 'General').trim();
  const destination = String(req.body?.destination ?? '').trim() || null;
  const checkIn = String(req.body?.checkInDate ?? req.body?.departureDate ?? '').trim() || null;
  const checkOut = String(req.body?.checkOutDate ?? req.body?.returnDate ?? '').trim() || null;
  const adults = Math.max(1, Number(req.body?.adults ?? 1) || 1);
  const children = Math.max(0, Number(req.body?.children ?? 0) || 0);
  const infants = Math.max(0, Number(req.body?.infants ?? 0) || 0);
  const rooms = Math.max(1, Number(req.body?.rooms ?? 1) || 1);
  const budgetAmount = req.body?.budgetAmount ? Number(req.body.budgetAmount) : null;
  const budgetCurrency = String(req.body?.budgetCurrency ?? 'EGP').trim();
  const message = String(req.body?.message ?? '').trim() || null;
  const sourcePage = String(req.body?.sourcePage ?? '/').trim();
  const campaign = String(req.body?.campaignAttribution ?? '').trim() || null;

  if (fullName.length < 2 || phone.length < 6 || !email.includes('@')) {
    return { error: 'Please provide valid full name, phone number, and email address.' };
  }

  const now = new Date().toISOString();
  let customer = db.prepare('SELECT id FROM customers WHERE email = ?').get(email) as { id: string } | undefined;
  if (!customer) {
    const custId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO customers (id, full_name, email, phone, country_code, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(custId, fullName, email, phone, countryCode, now, now);
    customer = { id: custId };
  } else {
    db.prepare('UPDATE customers SET full_name = ?, phone = ?, updated_at = ? WHERE id = ?').run(
      fullName,
      phone,
      now,
      customer.id,
    );
  }

  const inquiryId = crypto.randomUUID();
  const referenceNumber = generateReferenceNumber();
  db.prepare(`
    INSERT INTO inquiries (
      id, reference_number, idempotency_key, customer_id, service_type, destination,
      check_in_date, check_out_date, adults, children, infants, rooms,
      budget_amount, budget_currency, message, source_page, campaign_attribution,
      flight_details_json, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'New', ?, ?)
  `).run(
    inquiryId,
    referenceNumber,
    idempotencyKey,
    customer.id,
    serviceType,
    destination,
    checkIn,
    checkOut,
    adults,
    children,
    infants,
    rooms,
    budgetAmount,
    budgetCurrency,
    message,
    sourcePage,
    campaign,
    flightDetails ? JSON.stringify(flightDetails) : null,
    now,
    now,
  );

  db.prepare(`
    INSERT INTO inquiry_status_history (id, inquiry_id, from_status, to_status, changed_by_name, reason, created_at)
    VALUES (?, ?, 'New', 'New', 'Website Visitor', 'Inquiry submitted online', ?)
  `).run(crypto.randomUUID(), inquiryId, now);

  db.prepare(`
    INSERT INTO notifications (id, title, message, link_href, is_read, created_at)
    VALUES (?, ?, ?, '/dashboard/inquiries', 0, ?)
  `).run(
    crypto.randomUUID(),
    `New ${serviceType} Inquiry`,
    `${referenceNumber} · ${fullName}${destination ? ` (${destination})` : ''}`,
    now,
  );

  return { referenceNumber, status: 'New', createdAtUtc: now, deduplicated: false };
}

router.post('/public/inquiries', (req: Request, res: Response) => {
  const ip = req.ip ?? 'unknown';
  if (!checkPublicRateLimit(ip)) {
    res.status(429).json({ title: 'Too Many Requests', status: 429, detail: 'Please wait a moment before submitting again.' });
    return;
  }
  const result = createInquiryTransaction(req);
  if ('error' in result) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: result.error });
    return;
  }
  res.status(result.deduplicated ? 200 : 201).json(result);
});

router.post('/public/flight-inquiries', (req: Request, res: Response) => {
  const ip = req.ip ?? 'unknown';
  if (!checkPublicRateLimit(ip)) {
    res.status(429).json({ title: 'Too Many Requests', status: 429, detail: 'Please wait a moment before submitting again.' });
    return;
  }
  const origin = String(req.body?.origin ?? '').trim();
  const destination = String(req.body?.destination ?? '').trim();
  const tripType = String(req.body?.tripType ?? 'RoundTrip');
  const cabinClass = String(req.body?.cabinClass ?? 'Economy');
  if (!origin || !destination) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: 'Origin and destination airports/cities are required.' });
    return;
  }
  const result = createInquiryTransaction(req, 'Flight', {
    tripType,
    origin,
    destination,
    departureDate: req.body?.departureDate ?? null,
    returnDate: req.body?.returnDate ?? null,
    cabinClass,
  });
  if ('error' in result) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: result.error });
    return;
  }
  res.status(result.deduplicated ? 200 : 201).json(result);
});

router.get('/public/inquiries/:reference/status', (req: Request, res: Response) => {
  const ref = String(req.params.reference ?? '').trim().toUpperCase();
  const row = db
    .prepare('SELECT reference_number, service_type, destination, status, created_at, updated_at FROM inquiries WHERE reference_number = ?')
    .get(ref) as Record<string, unknown> | undefined;

  if (!row) {
    res.status(404).json({ title: 'Not Found', status: 404, detail: 'Inquiry reference not found.' });
    return;
  }

  res.json({
    referenceNumber: row.reference_number,
    serviceType: row.service_type,
    destination: row.destination,
    status: row.status,
    createdAtUtc: row.created_at,
    updatedAtUtc: row.updated_at,
  });
});

// ======================== ADMIN DASHBOARD & OPERATIONS ========================
router.get('/admin/dashboard/summary', requireAuth, requirePermission('inquiries.read'), (_req: AuthedRequest, res: Response) => {
  const totalInquiries = (db.prepare('SELECT COUNT(*) as c FROM inquiries').get() as { c: number }).c;
  const newInquiries = (db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'New'").get() as { c: number }).c;
  const inProgressInquiries = (
    db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status IN ('Contacted','InProgress','WaitingForCustomer','Quoted')").get() as {
      c: number;
    }
  ).c;
  const confirmedBookings = (db.prepare("SELECT COUNT(*) as c FROM bookings WHERE status = 'Confirmed'").get() as { c: number }).c;
  const cancelledRequests = (db.prepare("SELECT COUNT(*) as c FROM inquiries WHERE status = 'Cancelled'").get() as { c: number }).c;
  const totalCustomers = (db.prepare('SELECT COUNT(*) as c FROM customers WHERE is_deleted = 0').get() as { c: number }).c;
  const publishedHotels = (
    db.prepare("SELECT COUNT(*) as c FROM hotels WHERE is_deleted = 0 AND status = 'Published'").get() as { c: number }
  ).c;
  const publishedTrips = (
    db.prepare("SELECT COUNT(*) as c FROM trips WHERE is_deleted = 0 AND status = 'Published'").get() as { c: number }
  ).c;
  const activeCars = (
    db.prepare("SELECT COUNT(*) as c FROM cars WHERE is_deleted = 0 AND status = 'Published'").get() as { c: number }
  ).c;

  const conversionRatePercent =
    totalInquiries >= 5 ? Math.round((confirmedBookings / totalInquiries) * 1000) / 10 : null;

  const trends = db
    .prepare(`
      SELECT substr(created_at, 1, 10) as date, COUNT(*) as count
      FROM inquiries
      GROUP BY substr(created_at, 1, 10)
      ORDER BY date ASC
      LIMIT 14
    `)
    .all() as Array<{ date: string; count: number }>;

  const serviceDistribution = db
    .prepare('SELECT service_type as serviceType, COUNT(*) as count FROM inquiries GROUP BY service_type')
    .all() as Array<{ serviceType: string; count: number }>;

  const recentInquiries = (
    db
      .prepare(`
        SELECT i.*, c.full_name as customer_name, c.phone, c.email, s.full_name as staff_name
        FROM inquiries i
        JOIN customers c ON c.id = i.customer_id
        LEFT JOIN staff_users s ON s.id = i.assigned_staff_id
        ORDER BY i.created_at DESC
        LIMIT 8
      `)
      .all() as Array<Record<string, unknown>>
  ).map((i) => ({
    id: i.id,
    referenceNumber: i.reference_number,
    customerId: i.customer_id,
    customerName: i.customer_name,
    phone: i.phone,
    email: i.email,
    serviceType: i.service_type,
    destination: i.destination,
    status: i.status,
    assignedUserId: i.assigned_staff_id,
    assignedUserName: i.staff_name,
    followUpDateUtc: i.follow_up_date,
    createdAtUtc: i.created_at,
    updatedAtUtc: i.updated_at,
  }));

  const recentActivity = (
    db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 10').all() as Array<Record<string, unknown>>
  ).map((a) => ({
    id: a.id,
    actorEmail: a.actor_email,
    action: a.action,
    entityType: a.entity_type,
    occurredAtUtc: a.created_at,
  }));

  res.json({
    totalInquiries,
    newInquiries,
    inProgressInquiries,
    confirmedBookings,
    cancelledRequests,
    totalCustomers,
    publishedHotels,
    publishedTrips,
    activeCars,
    conversionRatePercent,
    inquiryTrends: trends,
    serviceDistribution,
    recentInquiries,
    recentActivity,
  });
});

router.get('/admin/inquiries', requireAuth, requirePermission('inquiries.read'), (req: AuthedRequest, res: Response) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const status = String(req.query.status ?? '').trim();
  const serviceType = String(req.query.serviceType ?? '').trim();

  const rows = (
    db
      .prepare(`
        SELECT i.*, c.full_name as customer_name, c.phone, c.email, s.full_name as staff_name
        FROM inquiries i
        JOIN customers c ON c.id = i.customer_id
        LEFT JOIN staff_users s ON s.id = i.assigned_staff_id
        ORDER BY i.created_at DESC
      `)
      .all() as Array<Record<string, unknown>>
  )
    .filter((i) => {
      if (status && i.status !== status) return false;
      if (serviceType && i.service_type !== serviceType) return false;
      if (q) {
        const hay = `${i.reference_number} ${i.customer_name} ${i.email} ${i.destination ?? ''}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    })
    .map((i) => ({
      id: i.id,
      referenceNumber: i.reference_number,
      customerId: i.customer_id,
      customerName: i.customer_name,
      phone: i.phone,
      email: i.email,
      serviceType: i.service_type,
      destination: i.destination,
      flightDetails: i.flight_details_json ? JSON.parse(String(i.flight_details_json)) : null,
      status: i.status,
      assignedUserId: i.assigned_staff_id,
      assignedUserName: i.staff_name,
      followUpDateUtc: i.follow_up_date,
      createdAtUtc: i.created_at,
      updatedAtUtc: i.updated_at,
    }));

  res.json({ items: rows, page: 1, pageSize: 50, totalCount: rows.length, totalPages: 1 });
});

router.get('/admin/inquiries/export', requireAuth, requirePermission('inquiries.export'), (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare(`
      SELECT i.reference_number, c.full_name, c.email, c.phone, i.service_type, i.destination, i.status, i.created_at
      FROM inquiries i
      JOIN customers c ON c.id = i.customer_id
      ORDER BY i.created_at DESC
    `)
    .all() as Array<Record<string, unknown>>;

  const headers = ['Reference', 'Customer', 'Email', 'Phone', 'Service', 'Destination', 'Status', 'CreatedAt'];
  const csvLines = [
    headers.map(safeCsvCell).join(','),
    ...rows.map((r) =>
      [
        r.reference_number,
        r.full_name,
        r.email,
        r.phone,
        r.service_type,
        r.destination ?? '',
        r.status,
        r.created_at,
      ]
        .map(safeCsvCell)
        .join(','),
    ),
  ];

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="adnan-tours-inquiries.csv"');
  res.send(csvLines.join('\n'));
});

router.get('/admin/inquiries/:id', requireAuth, requirePermission('inquiries.read'), (req: AuthedRequest, res: Response) => {
  const i = db
    .prepare(`
      SELECT i.*, c.full_name as customer_name, c.country_code, c.phone, c.email, s.full_name as staff_name
      FROM inquiries i
      JOIN customers c ON c.id = i.customer_id
      LEFT JOIN staff_users s ON s.id = i.assigned_staff_id
      WHERE i.id = ?
    `)
    .get(req.params.id) as Record<string, unknown> | undefined;

  if (!i) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }

  const notes = (
    db.prepare('SELECT * FROM inquiry_notes WHERE inquiry_id = ? ORDER BY created_at DESC').all(req.params.id) as Array<
      Record<string, unknown>
    >
  ).map((n) => ({
    id: n.id,
    authorName: n.author_name,
    content: n.content,
    channel: n.channel,
    createdAtUtc: n.created_at,
  }));

  const statusHistory = (
    db.prepare('SELECT * FROM inquiry_status_history WHERE inquiry_id = ? ORDER BY created_at DESC').all(req.params.id) as Array<
      Record<string, unknown>
    >
  ).map((h) => ({
    id: h.id,
    fromStatus: h.from_status,
    toStatus: h.to_status,
    changedByName: h.changed_by_name,
    reason: h.reason,
    changedAtUtc: h.created_at,
  }));

  res.json({
    id: i.id,
    referenceNumber: i.reference_number,
    customerId: i.customer_id,
    customerName: i.customer_name,
    countryCode: i.country_code,
    phone: i.phone,
    email: i.email,
    serviceType: i.service_type,
    destination: i.destination,
    checkInDateUtc: i.check_in_date,
    checkOutDateUtc: i.check_out_date,
    adults: i.adults,
    children: i.children,
    infants: i.infants,
    rooms: i.rooms,
    budgetAmount: i.budget_amount,
    budgetCurrency: i.budget_currency,
    message: i.message,
    sourcePage: i.source_page,
    campaignAttribution: i.campaign_attribution,
    flightDetails: i.flight_details_json ? JSON.parse(String(i.flight_details_json)) : null,
    status: i.status,
    assignedUserId: i.assigned_staff_id,
    assignedUserName: i.staff_name,
    followUpDateUtc: i.follow_up_date,
    createdAtUtc: i.created_at,
    updatedAtUtc: i.updated_at,
    notes,
    statusHistory,
  });
});

router.patch('/admin/inquiries/:id/status', requireAuth, requirePermission('inquiries.update'), (req: AuthedRequest, res: Response) => {
  const nextStatus = String(req.body?.status ?? '');
  if (!INQUIRY_STATUSES.includes(nextStatus as (typeof INQUIRY_STATUSES)[number])) {
    res.status(400).json({ title: 'Invalid Status', status: 400 });
    return;
  }

  const existing = db.prepare('SELECT id, status FROM inquiries WHERE id = ?').get(req.params.id) as
    | { id: string; status: string }
    | undefined;
  if (!existing) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE inquiries SET status = ?, updated_at = ? WHERE id = ?').run(nextStatus, now, req.params.id);
  db.prepare(`
    INSERT INTO inquiry_status_history (id, inquiry_id, from_status, to_status, changed_by_name, reason, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    req.params.id,
    existing.status,
    nextStatus,
    req.staffUser?.fullName ?? 'Staff',
    req.body?.reason ? String(req.body.reason).trim() : null,
    now,
  );

  logActivity(req.staffUser?.email ?? 'staff', `InquiryStatusChanged:${nextStatus}`, 'Inquiry', req.params.id);
  res.status(204).end();
});

router.post('/admin/inquiries/:id/notes', requireAuth, requirePermission('inquiries.update'), (req: AuthedRequest, res: Response) => {
  const content = String(req.body?.content ?? '').trim();
  if (!content) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: 'Note content is required.' });
    return;
  }
  const exists = db.prepare('SELECT id FROM inquiries WHERE id = ?').get(req.params.id);
  if (!exists) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }

  db.prepare(`
    INSERT INTO inquiry_notes (id, inquiry_id, author_staff_id, author_name, content, channel, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    crypto.randomUUID(),
    req.params.id,
    req.staffUser!.id,
    req.staffUser!.fullName,
    content,
    String(req.body?.channel ?? 'Dashboard'),
    new Date().toISOString(),
  );
  res.status(201).end();
});

router.post('/admin/inquiries/:id/assign', requireAuth, requirePermission('inquiries.assign'), (req: AuthedRequest, res: Response) => {
  const assignedUserId = String(req.body?.assignedUserId ?? '').trim();
  const staff = db.prepare('SELECT id FROM staff_users WHERE id = ? AND is_active = 1').get(assignedUserId);
  if (!staff) {
    res.status(400).json({ title: 'Bad Request', status: 400, detail: 'Active staff account not found.' });
    return;
  }
  db.prepare('UPDATE inquiries SET assigned_staff_id = ?, updated_at = ? WHERE id = ?').run(
    assignedUserId,
    new Date().toISOString(),
    req.params.id,
  );
  logActivity(req.staffUser!.email, 'InquiryAssigned', 'Inquiry', req.params.id);
  res.status(204).end();
});

// ======================== BOOKINGS & CUSTOMERS ========================
router.get('/admin/bookings', requireAuth, requirePermission('bookings.read'), (_req: AuthedRequest, res: Response) => {
  const rows = (
    db
      .prepare(`
        SELECT b.*, c.full_name as customer_name
        FROM bookings b
        JOIN customers c ON c.id = b.customer_id
        ORDER BY b.created_at DESC
      `)
      .all() as Array<Record<string, unknown>>
  ).map((b) => ({
    id: b.id,
    referenceNumber: b.reference_number,
    inquiryId: b.inquiry_id,
    customerName: b.customer_name,
    serviceType: b.service_type,
    status: b.status,
    quotedAmount: b.quoted_amount,
    currencyCode: b.currency_code,
    travelStartUtc: b.travel_start,
    travelEndUtc: b.travel_end,
    supplierConfirmed: Boolean(b.supplier_confirmed),
    supplierReference: b.supplier_reference,
    cancellationReason: b.cancellation_reason,
    createdAtUtc: b.created_at,
  }));
  res.json({ items: rows, page: 1, pageSize: 50, totalCount: rows.length, totalPages: 1 });
});

router.post('/admin/bookings', requireAuth, requirePermission('bookings.update'), (req: AuthedRequest, res: Response) => {
  const inquiryId = String(req.body?.inquiryId ?? '').trim();
  const inq = db
    .prepare('SELECT id, customer_id, service_type, check_in_date, check_out_date FROM inquiries WHERE id = ?')
    .get(inquiryId) as
    | { id: string; customer_id: string; service_type: string; check_in_date: string | null; check_out_date: string | null }
    | undefined;
  if (!inq) {
    res.status(404).json({ title: 'Inquiry Not Found', status: 404 });
    return;
  }

  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const referenceNumber = `BK-${generateReferenceNumber().slice(4)}`;
  const quotedAmount = req.body?.quotedAmount ? Number(req.body.quotedAmount) : null;
  const currencyCode = String(req.body?.currencyCode ?? 'EGP');

  db.prepare(`
    INSERT INTO bookings (
      id, reference_number, inquiry_id, customer_id, service_type, status,
      quoted_amount, currency_code, travel_start, travel_end, supplier_confirmed, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, 'Pending', ?, ?, ?, ?, 0, ?, ?)
  `).run(id, referenceNumber, inq.id, inq.customer_id, inq.service_type, quotedAmount, currencyCode, inq.check_in_date, inq.check_out_date, now, now);

  logActivity(req.staffUser!.email, 'BookingRequestCreated', 'Booking', id);
  res.status(201).json({ id, referenceNumber });
});

router.patch('/admin/bookings/:id', requireAuth, requirePermission('bookings.update'), (req: AuthedRequest, res: Response) => {
  const existing = db.prepare('SELECT id FROM bookings WHERE id = ?').get(req.params.id);
  if (!existing) {
    res.status(404).json({ title: 'Not Found', status: 404 });
    return;
  }
  const status = String(req.body?.status ?? 'Pending');
  const supplierConfirmed = req.body?.supplierConfirmed ? 1 : 0;
  const supplierReference = req.body?.supplierReference ? String(req.body.supplierReference).trim() : null;
  const cancellationReason = req.body?.cancellationReason ? String(req.body.cancellationReason).trim() : null;
  const quotedAmount = req.body?.quotedAmount !== undefined && req.body?.quotedAmount !== '' ? Number(req.body.quotedAmount) : null;

  db.prepare(`
    UPDATE bookings
    SET status = ?, supplier_confirmed = ?, supplier_reference = ?, cancellation_reason = ?, quoted_amount = COALESCE(?, quoted_amount), updated_at = ?
    WHERE id = ?
  `).run(status, supplierConfirmed, supplierReference, cancellationReason, quotedAmount, new Date().toISOString(), req.params.id);

  logActivity(req.staffUser!.email, `BookingUpdated:${status}`, 'Booking', req.params.id);
  res.status(204).end();
});

router.get('/admin/customers', requireAuth, requirePermission('customers.read'), (req: AuthedRequest, res: Response) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const rows = (
    db
      .prepare(`
        SELECT c.*,
          (SELECT COUNT(*) FROM inquiries i WHERE i.customer_id = c.id) as inquiry_count,
          (SELECT COUNT(*) FROM bookings b WHERE b.customer_id = c.id) as booking_count
        FROM customers c
        WHERE c.is_deleted = 0
        ORDER BY c.created_at DESC
      `)
      .all() as Array<Record<string, unknown>>
  )
    .filter((c) => {
      if (!q) return true;
      return `${c.full_name} ${c.email} ${c.phone}`.toLowerCase().includes(q);
    })
    .map((c) => ({
      id: c.id,
      fullName: c.full_name,
      email: c.email,
      phone: c.phone,
      countryCode: c.country_code,
      inquiryCount: c.inquiry_count,
      bookingCount: c.booking_count,
      createdAtUtc: c.created_at,
    }));

  res.json({ items: rows, page: 1, pageSize: 50, totalCount: rows.length, totalPages: 1 });
});

// ======================== ADMIN CATALOG CRUD ========================
router.get('/admin/catalog/destinations', requireAuth, requirePermission('content.manage'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM destinations WHERE is_deleted = 0 ORDER BY created_at DESC').all() as Array<
    Record<string, unknown>
  >;
  res.json(
    rows.map((d) => ({
      id: d.id,
      slug: d.slug,
      nameEn: d.name_en,
      nameAr: d.name_ar,
      countryEn: d.country_en,
      countryAr: d.country_ar,
      summaryEn: d.summary_en,
      summaryAr: d.summary_ar,
      coverImageUrl: d.cover_image_url,
      isFeatured: Boolean(d.is_featured),
      status: d.status,
    })),
  );
});

router.post('/admin/catalog/destinations', requireAuth, requirePermission('content.manage'), (req: AuthedRequest, res: Response) => {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const nameEn = String(req.body?.nameEn ?? '').trim();
  const nameAr = String(req.body?.nameAr ?? '').trim();
  const slug = makeSlug(String(req.body?.slug ?? nameEn), 'dest');
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';

  db.prepare(`
    INSERT INTO destinations (id, slug, name_en, name_ar, country_en, country_ar, summary_en, summary_ar, cover_image_url, is_featured, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    nameEn,
    nameAr,
    String(req.body?.countryEn ?? 'Egypt'),
    String(req.body?.countryAr ?? 'مصر'),
    req.body?.summaryEn ?? null,
    req.body?.summaryAr ?? null,
    req.body?.coverImageUrl ?? null,
    req.body?.isFeatured ? 1 : 0,
    status,
    now,
    now,
  );
  logActivity(req.staffUser!.email, 'DestinationCreated', 'Destination', id);
  res.status(201).json({ id, slug });
});

router.delete('/admin/catalog/destinations/:id', requireAuth, requirePermission('content.manage'), (req: AuthedRequest, res: Response) => {
  db.prepare("UPDATE destinations SET is_deleted = 1, status = 'Archived', updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    req.params.id,
  );
  res.status(204).end();
});

router.get('/admin/catalog/hotels', requireAuth, requirePermission('hotels.update'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM hotels WHERE is_deleted = 0 ORDER BY updated_at DESC').all() as Array<Record<string, unknown>>;
  res.json(rows.map(mapHotel));
});

router.post('/admin/catalog/hotels', requireAuth, requirePermission('hotels.create'), (req: AuthedRequest, res: Response) => {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const nameEn = String(req.body?.nameEn ?? '').trim();
  const nameAr = String(req.body?.nameAr ?? '').trim();
  if (!nameEn || !nameAr) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: 'Arabic and English hotel names are required.' });
    return;
  }
  const slug = makeSlug(String(req.body?.slug ?? nameEn), 'hotel');
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';

  db.prepare(`
    INSERT INTO hotels (
      id, slug, name_en, name_ar, description_en, description_ar,
      destination_name_en, destination_name_ar, address_en, address_ar,
      verified_star_rating, price_display_mode, starting_price, currency_code,
      amenities_json, images_json, is_featured, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    nameEn,
    nameAr,
    String(req.body?.descriptionEn ?? ''),
    String(req.body?.descriptionAr ?? ''),
    String(req.body?.destinationNameEn ?? 'Cairo'),
    String(req.body?.destinationNameAr ?? 'القاهرة'),
    String(req.body?.addressEn ?? ''),
    String(req.body?.addressAr ?? ''),
    req.body?.verifiedStarRating ? Number(req.body.verifiedStarRating) : null,
    req.body?.startingPrice ? 'StartingFrom' : 'InquiryOnly',
    req.body?.startingPrice ? Number(req.body.startingPrice) : null,
    String(req.body?.currencyCode ?? 'EGP'),
    JSON.stringify(req.body?.amenities ?? []),
    JSON.stringify(req.body?.images ?? []),
    req.body?.isFeatured ? 1 : 0,
    status,
    now,
    now,
  );
  logActivity(req.staffUser!.email, 'HotelCreated', 'Hotel', id);
  res.status(201).json({ id, slug });
});

router.put('/admin/catalog/hotels/:id', requireAuth, requirePermission('hotels.update'), (req: AuthedRequest, res: Response) => {
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';
  db.prepare(`
    UPDATE hotels
    SET name_en = ?, name_ar = ?, description_en = ?, description_ar = ?,
        destination_name_en = ?, destination_name_ar = ?, address_en = ?, address_ar = ?,
        verified_star_rating = ?, price_display_mode = ?, starting_price = ?, currency_code = ?,
        amenities_json = COALESCE(?, amenities_json),
        images_json = COALESCE(?, images_json), is_featured = ?, status = ?, updated_at = ?
    WHERE id = ? AND is_deleted = 0
  `).run(
    String(req.body?.nameEn ?? ''),
    String(req.body?.nameAr ?? ''),
    String(req.body?.descriptionEn ?? ''),
    String(req.body?.descriptionAr ?? ''),
    String(req.body?.destinationNameEn ?? 'Cairo'),
    String(req.body?.destinationNameAr ?? 'القاهرة'),
    String(req.body?.addressEn ?? ''),
    String(req.body?.addressAr ?? ''),
    req.body?.verifiedStarRating ? Number(req.body.verifiedStarRating) : null,
    req.body?.startingPrice ? 'StartingFrom' : 'InquiryOnly',
    req.body?.startingPrice ? Number(req.body.startingPrice) : null,
    String(req.body?.currencyCode ?? 'EGP'),
    Array.isArray(req.body?.amenities) ? JSON.stringify(req.body.amenities) : null,
    Array.isArray(req.body?.images) ? JSON.stringify(req.body.images) : null,
    req.body?.isFeatured ? 1 : 0,
    status,
    new Date().toISOString(),
    req.params.id,
  );
  logActivity(req.staffUser!.email, 'HotelUpdated', 'Hotel', req.params.id);
  res.status(204).end();
});

router.delete('/admin/catalog/hotels/:id', requireAuth, requirePermission('hotels.delete'), (req: AuthedRequest, res: Response) => {
  db.prepare("UPDATE hotels SET is_deleted = 1, status = 'Archived', updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    req.params.id,
  );
  logActivity(req.staffUser!.email, 'HotelArchived', 'Hotel', req.params.id);
  res.status(204).end();
});

router.get('/admin/catalog/trips', requireAuth, requirePermission('trips.update'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM trips WHERE is_deleted = 0 ORDER BY updated_at DESC').all() as Array<Record<string, unknown>>;
  res.json(rows.map(mapTrip));
});

router.post('/admin/catalog/trips', requireAuth, requirePermission('trips.create'), (req: AuthedRequest, res: Response) => {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const nameEn = String(req.body?.nameEn ?? '').trim();
  const nameAr = String(req.body?.nameAr ?? '').trim();
  if (!nameEn || !nameAr) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: 'Arabic and English trip names are required.' });
    return;
  }
  const slug = makeSlug(String(req.body?.slug ?? nameEn), 'trip');
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';

  db.prepare(`
    INSERT INTO trips (
      id, slug, name_en, name_ar, short_description_en, short_description_ar,
      full_description_en, full_description_ar, destination_name_en, destination_name_ar,
      duration_days, departure_location_en, departure_location_ar, price, currency_code,
      itinerary_json, inclusions_json, exclusions_json, images_json, is_featured, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    nameEn,
    nameAr,
    String(req.body?.shortDescriptionEn ?? ''),
    String(req.body?.shortDescriptionAr ?? ''),
    String(req.body?.fullDescriptionEn ?? req.body?.shortDescriptionEn ?? ''),
    String(req.body?.fullDescriptionAr ?? req.body?.shortDescriptionAr ?? ''),
    String(req.body?.destinationNameEn ?? 'Egypt'),
    String(req.body?.destinationNameAr ?? 'مصر'),
    Math.max(1, Number(req.body?.durationDays ?? 1)),
    String(req.body?.departureLocationEn ?? 'Cairo'),
    String(req.body?.departureLocationAr ?? 'القاهرة'),
    req.body?.price ? Number(req.body.price) : null,
    String(req.body?.currencyCode ?? 'EGP'),
    JSON.stringify(req.body?.itinerary ?? []),
    JSON.stringify(req.body?.inclusions ?? []),
    JSON.stringify(req.body?.exclusions ?? []),
    JSON.stringify(req.body?.images ?? []),
    req.body?.isFeatured ? 1 : 0,
    status,
    now,
    now,
  );
  logActivity(req.staffUser!.email, 'TripCreated', 'Trip', id);
  res.status(201).json({ id, slug });
});

router.put('/admin/catalog/trips/:id', requireAuth, requirePermission('trips.update'), (req: AuthedRequest, res: Response) => {
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';
  db.prepare(`
    UPDATE trips
    SET name_en = ?, name_ar = ?, short_description_en = ?, short_description_ar = ?,
        full_description_en = ?, full_description_ar = ?, destination_name_en = ?, destination_name_ar = ?,
        duration_days = ?, departure_location_en = ?, departure_location_ar = ?,
        price = ?, currency_code = ?,
        itinerary_json = COALESCE(?, itinerary_json),
        inclusions_json = COALESCE(?, inclusions_json),
        exclusions_json = COALESCE(?, exclusions_json),
        images_json = COALESCE(?, images_json),
        is_featured = ?, status = ?, updated_at = ?
    WHERE id = ? AND is_deleted = 0
  `).run(
    String(req.body?.nameEn ?? ''),
    String(req.body?.nameAr ?? ''),
    String(req.body?.shortDescriptionEn ?? ''),
    String(req.body?.shortDescriptionAr ?? ''),
    String(req.body?.fullDescriptionEn ?? req.body?.shortDescriptionEn ?? ''),
    String(req.body?.fullDescriptionAr ?? req.body?.shortDescriptionAr ?? ''),
    String(req.body?.destinationNameEn ?? 'Egypt'),
    String(req.body?.destinationNameAr ?? 'مصر'),
    Math.max(1, Number(req.body?.durationDays ?? 1)),
    String(req.body?.departureLocationEn ?? 'Cairo'),
    String(req.body?.departureLocationAr ?? 'القاهرة'),
    req.body?.price ? Number(req.body.price) : null,
    String(req.body?.currencyCode ?? 'EGP'),
    Array.isArray(req.body?.itinerary) ? JSON.stringify(req.body.itinerary) : null,
    Array.isArray(req.body?.inclusions) ? JSON.stringify(req.body.inclusions) : null,
    Array.isArray(req.body?.exclusions) ? JSON.stringify(req.body.exclusions) : null,
    Array.isArray(req.body?.images) ? JSON.stringify(req.body.images) : null,
    req.body?.isFeatured ? 1 : 0,
    status,
    new Date().toISOString(),
    req.params.id,
  );
  logActivity(req.staffUser!.email, 'TripUpdated', 'Trip', req.params.id);
  res.status(204).end();
});

router.delete('/admin/catalog/trips/:id', requireAuth, requirePermission('trips.delete'), (req: AuthedRequest, res: Response) => {
  db.prepare("UPDATE trips SET is_deleted = 1, status = 'Archived', updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    req.params.id,
  );
  logActivity(req.staffUser!.email, 'TripArchived', 'Trip', req.params.id);
  res.status(204).end();
});

router.get('/admin/catalog/cars', requireAuth, requirePermission('cars.manage'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM cars WHERE is_deleted = 0 ORDER BY updated_at DESC').all() as Array<Record<string, unknown>>;
  res.json(rows.map(mapCar));
});

router.post('/admin/catalog/cars', requireAuth, requirePermission('cars.manage'), (req: AuthedRequest, res: Response) => {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const make = String(req.body?.make ?? '').trim();
  const model = String(req.body?.model ?? '').trim();
  const year = Number(req.body?.year ?? 2026);
  const slug = makeSlug(`${make}-${model}-${year}`, 'car');
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';

  db.prepare(`
    INSERT INTO cars (
      id, slug, make, model, year, transmission, passenger_capacity, luggage_capacity,
      fuel_type_en, fuel_type_ar, daily_price, currency_code, rental_conditions_en, rental_conditions_ar,
      images_json, is_featured, status, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    make,
    model,
    year,
    String(req.body?.transmission ?? 'Automatic'),
    Math.max(1, Number(req.body?.passengerCapacity ?? 4)),
    Math.max(0, Number(req.body?.luggageCapacity ?? 2)),
    String(req.body?.fuelTypeEn ?? 'Petrol'),
    String(req.body?.fuelTypeAr ?? 'بنزين'),
    req.body?.dailyPrice ? Number(req.body.dailyPrice) : null,
    String(req.body?.currencyCode ?? 'EGP'),
    req.body?.rentalConditionsEn ?? null,
    req.body?.rentalConditionsAr ?? null,
    JSON.stringify(req.body?.images ?? []),
    req.body?.isFeatured ? 1 : 0,
    status,
    now,
    now,
  );
  logActivity(req.staffUser!.email, 'CarCreated', 'Car', id);
  res.status(201).json({ id, slug });
});

router.put('/admin/catalog/cars/:id', requireAuth, requirePermission('cars.manage'), (req: AuthedRequest, res: Response) => {
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';
  db.prepare(`
    UPDATE cars
    SET make = ?, model = ?, year = ?, transmission = ?, passenger_capacity = ?, luggage_capacity = ?,
        daily_price = ?, currency_code = ?, rental_conditions_en = ?, rental_conditions_ar = ?,
        images_json = COALESCE(?, images_json), is_featured = ?, status = ?, updated_at = ?
    WHERE id = ? AND is_deleted = 0
  `).run(
    String(req.body?.make ?? ''),
    String(req.body?.model ?? ''),
    Number(req.body?.year ?? 2026),
    String(req.body?.transmission ?? 'Automatic'),
    Math.max(1, Number(req.body?.passengerCapacity ?? 4)),
    Math.max(0, Number(req.body?.luggageCapacity ?? 2)),
    req.body?.dailyPrice ? Number(req.body.dailyPrice) : null,
    String(req.body?.currencyCode ?? 'EGP'),
    req.body?.rentalConditionsEn ?? null,
    req.body?.rentalConditionsAr ?? null,
    Array.isArray(req.body?.images) ? JSON.stringify(req.body.images) : null,
    req.body?.isFeatured ? 1 : 0,
    status,
    new Date().toISOString(),
    req.params.id,
  );
  res.status(204).end();
});

router.delete('/admin/catalog/cars/:id', requireAuth, requirePermission('cars.manage'), (req: AuthedRequest, res: Response) => {
  db.prepare("UPDATE cars SET is_deleted = 1, status = 'Archived', updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    req.params.id,
  );
  res.status(204).end();
});

router.get('/admin/catalog/offers', requireAuth, requirePermission('offers.manage'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM offers WHERE is_deleted = 0 ORDER BY starts_at DESC').all() as Array<Record<string, unknown>>;
  res.json(rows.map(mapOffer));
});

router.post('/admin/catalog/offers', requireAuth, requirePermission('offers.manage'), (req: AuthedRequest, res: Response) => {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const titleEn = String(req.body?.titleEn ?? '').trim();
  const titleAr = String(req.body?.titleAr ?? '').trim();
  const slug = makeSlug(String(req.body?.slug ?? titleEn), 'offer');
  const status = PUBLICATION_STATUSES.includes(req.body?.status) ? req.body.status : 'Draft';

  db.prepare(`
    INSERT INTO offers (id, slug, title_en, title_ar, description_en, description_ar, discount_percent, starts_at, ends_at, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    slug,
    titleEn,
    titleAr,
    String(req.body?.descriptionEn ?? ''),
    String(req.body?.descriptionAr ?? ''),
    req.body?.discountPercent ? Number(req.body.discountPercent) : null,
    String(req.body?.startsAtUtc ?? now),
    String(req.body?.endsAtUtc ?? new Date(Date.now() + 14 * 86400000).toISOString()),
    status,
    now,
    now,
  );
  logActivity(req.staffUser!.email, 'OfferCreated', 'Offer', id);
  res.status(201).json({ id, slug });
});

router.delete('/admin/catalog/offers/:id', requireAuth, requirePermission('offers.manage'), (req: AuthedRequest, res: Response) => {
  db.prepare("UPDATE offers SET is_deleted = 1, status = 'Archived', updated_at = ? WHERE id = ?").run(
    new Date().toISOString(),
    req.params.id,
  );
  res.status(204).end();
});

// ======================== CMS, FAQs, MEDIA, USERS, SETTINGS ========================
router.get('/admin/content', requireAuth, requirePermission('content.manage'), (_req: AuthedRequest, res: Response) => {
  const pages = db.prepare('SELECT * FROM page_contents ORDER BY slug ASC').all() as Array<Record<string, unknown>>;
  res.json(
    pages.map((p) => ({
      slug: p.slug,
      titleEn: p.title_en,
      titleAr: p.title_ar,
      bodyEn: p.body_en,
      bodyAr: p.body_ar,
      sections: JSON.parse(String(p.sections_json || '{}')),
      updatedAtUtc: p.updated_at,
    })),
  );
});

router.put('/admin/content/:slug', requireAuth, requirePermission('content.manage'), (req: AuthedRequest, res: Response) => {
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO page_contents (slug, title_en, title_ar, body_en, body_ar, sections_json, seo_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(slug) DO UPDATE SET
      title_en = excluded.title_en,
      title_ar = excluded.title_ar,
      body_en = excluded.body_en,
      body_ar = excluded.body_ar,
      sections_json = excluded.sections_json,
      updated_at = excluded.updated_at
  `).run(
    req.params.slug,
    String(req.body?.titleEn ?? ''),
    String(req.body?.titleAr ?? ''),
    String(req.body?.bodyEn ?? ''),
    String(req.body?.bodyAr ?? ''),
    JSON.stringify(req.body?.sections ?? {}),
    JSON.stringify(req.body?.seo ?? {}),
    now,
  );
  logActivity(req.staffUser!.email, 'CmsPageUpdated', 'PageContent', req.params.slug);
  res.status(204).end();
});

router.post('/admin/catalog/faqs', requireAuth, requirePermission('content.manage'), (req: AuthedRequest, res: Response) => {
  const id = crypto.randomUUID();
  db.prepare(`
    INSERT INTO faq_items (id, question_en, question_ar, answer_en, answer_ar, sort_order, is_published, created_at)
    VALUES (?, ?, ?, ?, ?, ?, 1, ?)
  `).run(
    id,
    String(req.body?.questionEn ?? ''),
    String(req.body?.questionAr ?? ''),
    String(req.body?.answerEn ?? ''),
    String(req.body?.answerAr ?? ''),
    Number(req.body?.sortOrder ?? 0),
    new Date().toISOString(),
  );
  res.status(201).json({ id });
});

router.delete('/admin/catalog/faqs/:id', requireAuth, requirePermission('content.manage'), (req: AuthedRequest, res: Response) => {
  db.prepare('DELETE FROM faq_items WHERE id = ?').run(req.params.id);
  res.status(204).end();
});

router.get('/admin/media', requireAuth, requirePermission('media.manage'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM media_assets ORDER BY created_at DESC').all() as Array<Record<string, unknown>>;
  res.json({
    items: rows.map((m) => ({
      id: m.id,
      fileName: m.file_name,
      contentType: m.content_type,
      sizeBytes: m.size_bytes,
      url: m.public_url,
      category: m.category,
      altTextEn: m.alt_text_en,
      altTextAr: m.alt_text_ar,
      createdAtUtc: m.created_at,
    })),
    page: 1,
    pageSize: 50,
    totalCount: rows.length,
    totalPages: 1,
  });
});

router.post('/admin/media/upload', requireAuth, requirePermission('media.manage'), (req: AuthedRequest, res: Response) => {
  const rawBase64 = String(req.body?.dataBase64 ?? '');
  const base64Body = rawBase64.includes(',') ? rawBase64.split(',').pop() ?? '' : rawBase64;
  const buf = Buffer.from(base64Body, 'base64');

  if (buf.length === 0 || buf.length > 5 * 1024 * 1024) {
    res.status(400).json({ title: 'Invalid Upload Size', status: 400, detail: 'File must be between 1 byte and 5 MB.' });
    return;
  }

  // Magic-byte signature verification (JPEG, PNG, WEBP)
  let ext = '';
  let mime = '';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    ext = '.jpg';
    mime = 'image/jpeg';
  } else if (buf.length >= 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    ext = '.png';
    mime = 'image/png';
  } else if (
    buf.length >= 12 &&
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    ext = '.webp';
    mime = 'image/webp';
  } else {
    res.status(400).json({
      title: 'Unsupported File Signature',
      status: 400,
      detail: 'Only verified JPEG, PNG, or WebP images are permitted.',
    });
    return;
  }

  const storageKey = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.resolve(UPLOAD_ROOT, storageKey);
  if (!targetPath.startsWith(UPLOAD_ROOT + path.sep)) {
    res.status(400).json({ title: 'Invalid Storage Path', status: 400 });
    return;
  }

  fs.writeFileSync(targetPath, buf);

  const id = crypto.randomUUID();
  const publicUrl = `/uploads/${storageKey}`;
  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO media_assets (id, file_name, storage_key, content_type, size_bytes, public_url, category, alt_text_en, alt_text_ar, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    path.basename(String(req.body?.fileName ?? `image${ext}`)),
    storageKey,
    mime,
    buf.length,
    publicUrl,
    String(req.body?.category ?? 'general'),
    req.body?.altTextEn ?? null,
    req.body?.altTextAr ?? null,
    now,
  );

  logActivity(req.staffUser!.email, 'MediaUploaded', 'MediaAsset', id);
  res.status(201).json({ id, url: publicUrl, contentType: mime, sizeBytes: buf.length });
});

router.delete('/admin/media/:id', requireAuth, requirePermission('media.manage'), (req: AuthedRequest, res: Response) => {
  const row = db.prepare('SELECT storage_key FROM media_assets WHERE id = ?').get(req.params.id) as
    | { storage_key: string }
    | undefined;
  if (row) {
    const resolved = path.resolve(UPLOAD_ROOT, path.basename(row.storage_key));
    if (resolved.startsWith(UPLOAD_ROOT + path.sep) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
    db.prepare('DELETE FROM media_assets WHERE id = ?').run(req.params.id);
  }
  res.status(204).end();
});

router.get('/admin/notifications', requireAuth, (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM notifications ORDER BY created_at DESC LIMIT 20').all() as Array<Record<string, unknown>>;
  res.json(
    rows.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      linkHref: n.link_href,
      isRead: Boolean(n.is_read),
      createdAtUtc: n.created_at,
    })),
  );
});

router.post('/admin/notifications/read-all', requireAuth, (_req: AuthedRequest, res: Response) => {
  db.prepare('UPDATE notifications SET is_read = 1').run();
  res.status(204).end();
});

router.get('/admin/staff-options', requireAuth, requirePermission('inquiries.read'), (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT id, full_name, role FROM staff_users WHERE is_active = 1 ORDER BY full_name ASC')
    .all() as Array<Record<string, unknown>>;
  res.json(rows.map((u) => ({ id: u.id, fullName: u.full_name, role: u.role })));
});

router.get('/admin/users', requireAuth, requirePermission('users.manage'), (_req: AuthedRequest, res: Response) => {
  const rows = db
    .prepare('SELECT id, email, full_name, role, is_active, created_at FROM staff_users ORDER BY created_at DESC')
    .all() as Array<Record<string, unknown>>;
  res.json({
    users: rows.map((u) => ({
      id: u.id,
      email: u.email,
      fullName: u.full_name,
      role: u.role,
      isActive: Boolean(u.is_active),
      createdAtUtc: u.created_at,
    })),
    roles: Object.keys(ROLE_PERMISSIONS),
    rolePermissions: ROLE_PERMISSIONS,
  });
});

router.post('/admin/users', requireAuth, requirePermission('users.manage'), (req: AuthedRequest, res: Response) => {
  const email = String(req.body?.email ?? '').trim().toLowerCase();
  const fullName = String(req.body?.fullName ?? '').trim();
  const role = String(req.body?.role ?? 'Sales Agent');
  const password = String(req.body?.password ?? '');

  if (!email.includes('@') || fullName.length < 2 || password.length < 8 || !(role in ROLE_PERMISSIONS)) {
    res.status(400).json({ title: 'Validation Failed', status: 400, detail: 'Valid email, name, role, and 8+ char password required.' });
    return;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  try {
    db.prepare(`
      INSERT INTO staff_users (id, email, full_name, role, password_hash, is_active, failed_attempts, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 1, 0, ?, ?)
    `).run(id, email, fullName, role, hashPassword(password), now, now);
    logActivity(req.staffUser!.email, `StaffCreated:${role}`, 'StaffUser', id);
    res.status(201).json({ id, email, fullName, role });
  } catch {
    res.status(409).json({ title: 'Conflict', status: 409, detail: 'A staff account with that email already exists.' });
  }
});

router.get('/admin/activity-logs', requireAuth, requirePermission('audit.read'), (_req: AuthedRequest, res: Response) => {
  const rows = db.prepare('SELECT * FROM activity_logs ORDER BY created_at DESC LIMIT 50').all() as Array<Record<string, unknown>>;
  res.json({
    items: rows.map((a) => ({
      id: a.id,
      actorEmail: a.actor_email,
      action: a.action,
      entityType: a.entity_type,
      entityId: a.entity_id,
      createdAtUtc: a.created_at,
    })),
    page: 1,
    pageSize: 50,
    totalCount: rows.length,
    totalPages: 1,
  });
});

router.put('/admin/settings', requireAuth, requirePermission('settings.manage'), (req: AuthedRequest, res: Response) => {
  const now = new Date().toISOString();
  db.prepare(`
    UPDATE business_settings SET
      business_name_en = ?, business_name_ar = ?, tagline_en = ?, tagline_ar = ?,
      address_en = ?, address_ar = ?, phone = ?, whatsapp_number = ?, email = ?,
      business_hours_en = ?, business_hours_ar = ?, social_links_json = ?,
      verified_latitude = ?, verified_longitude = ?, updated_at = ?
    WHERE id = 1
  `).run(
    String(req.body?.businessNameEn ?? 'Adnan Tours'),
    String(req.body?.businessNameAr ?? 'عدنان تورز'),
    String(req.body?.taglineEn ?? 'Your gateway to Egypt and beyond.'),
    String(req.body?.taglineAr ?? 'بوابتك إلى مصر والعالم.'),
    String(req.body?.addressEn ?? ''),
    String(req.body?.addressAr ?? ''),
    String(req.body?.phone ?? '01114141014'),
    String(req.body?.whatsAppNumber ?? '201114141014'),
    String(req.body?.email ?? 'info@adnan-tours.com'),
    String(req.body?.businessHoursEn ?? ''),
    String(req.body?.businessHoursAr ?? ''),
    JSON.stringify(req.body?.socialLinks ?? {}),
    req.body?.verifiedLatitude ? Number(req.body.verifiedLatitude) : null,
    req.body?.verifiedLongitude ? Number(req.body.verifiedLongitude) : null,
    now,
  );
  logActivity(req.staffUser!.email, 'BusinessSettingsUpdated', 'BusinessSetting', '1');
  res.status(204).end();
});

export default router;
