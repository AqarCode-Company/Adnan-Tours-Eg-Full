import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

const STORAGE_ROOT = path.resolve(process.env.LEGACY_STORAGE_ROOT ?? path.join(process.cwd(), '../..'));
const DATA_DIR = path.join(STORAGE_ROOT, 'data');
const UPLOADS_DIR = path.join(STORAGE_ROOT, 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

export const UPLOAD_ROOT = UPLOADS_DIR;
export const db = new DatabaseSync(path.join(DATA_DIR, 'adnan-tours.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS business_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    business_name_en TEXT NOT NULL,
    business_name_ar TEXT NOT NULL,
    tagline_en TEXT NOT NULL,
    tagline_ar TEXT NOT NULL,
    address_en TEXT NOT NULL,
    address_ar TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp_number TEXT NOT NULL,
    email TEXT NOT NULL,
    website_url TEXT NOT NULL,
    default_locale TEXT NOT NULL DEFAULT 'ar',
    default_currency TEXT NOT NULL DEFAULT 'EGP',
    business_hours_en TEXT NOT NULL,
    business_hours_ar TEXT NOT NULL,
    social_links_json TEXT NOT NULL DEFAULT '{}',
    payment_enabled INTEGER NOT NULL DEFAULT 0,
    verified_latitude REAL,
    verified_longitude REAL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS staff_users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    failed_attempts INTEGER NOT NULL DEFAULT 0,
    locked_until TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS destinations (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    country_en TEXT NOT NULL,
    country_ar TEXT NOT NULL,
    summary_en TEXT,
    summary_ar TEXT,
    cover_image_url TEXT,
    is_featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Draft',
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS hotels (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    description_en TEXT NOT NULL,
    description_ar TEXT NOT NULL,
    destination_id TEXT,
    destination_name_en TEXT NOT NULL DEFAULT 'Cairo',
    destination_name_ar TEXT NOT NULL DEFAULT 'القاهرة',
    address_en TEXT NOT NULL,
    address_ar TEXT NOT NULL,
    verified_star_rating INTEGER,
    latitude REAL,
    longitude REAL,
    room_summary_en TEXT,
    room_summary_ar TEXT,
    price_display_mode TEXT NOT NULL DEFAULT 'InquiryOnly',
    starting_price REAL,
    currency_code TEXT DEFAULT 'EGP',
    amenities_json TEXT NOT NULL DEFAULT '[]',
    images_json TEXT NOT NULL DEFAULT '[]',
    seo_json TEXT NOT NULL DEFAULT '{}',
    is_featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Draft',
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS trips (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name_en TEXT NOT NULL,
    name_ar TEXT NOT NULL,
    short_description_en TEXT NOT NULL,
    short_description_ar TEXT NOT NULL,
    full_description_en TEXT NOT NULL,
    full_description_ar TEXT NOT NULL,
    category_name_en TEXT NOT NULL DEFAULT 'Cultural Heritage',
    category_name_ar TEXT NOT NULL DEFAULT 'تراث ثقافي',
    destination_id TEXT,
    destination_name_en TEXT NOT NULL DEFAULT 'Cairo',
    destination_name_ar TEXT NOT NULL DEFAULT 'القاهرة',
    duration_days INTEGER NOT NULL DEFAULT 1,
    departure_location_en TEXT NOT NULL,
    departure_location_ar TEXT NOT NULL,
    meeting_point_en TEXT,
    meeting_point_ar TEXT,
    price REAL,
    discount_percent REAL,
    currency_code TEXT DEFAULT 'EGP',
    max_capacity INTEGER,
    itinerary_json TEXT NOT NULL DEFAULT '[]',
    inclusions_json TEXT NOT NULL DEFAULT '[]',
    exclusions_json TEXT NOT NULL DEFAULT '[]',
    departures_json TEXT NOT NULL DEFAULT '[]',
    images_json TEXT NOT NULL DEFAULT '[]',
    seo_json TEXT NOT NULL DEFAULT '{}',
    is_featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Draft',
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cars (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    year INTEGER NOT NULL,
    category_name_en TEXT NOT NULL DEFAULT 'Sedan',
    category_name_ar TEXT NOT NULL DEFAULT 'سيدان',
    transmission TEXT NOT NULL DEFAULT 'Automatic',
    passenger_capacity INTEGER NOT NULL DEFAULT 4,
    luggage_capacity INTEGER NOT NULL DEFAULT 2,
    fuel_type_en TEXT NOT NULL DEFAULT 'Petrol',
    fuel_type_ar TEXT NOT NULL DEFAULT 'بنزين',
    daily_price REAL,
    currency_code TEXT DEFAULT 'EGP',
    rental_conditions_en TEXT,
    rental_conditions_ar TEXT,
    availability_label_en TEXT,
    availability_label_ar TEXT,
    images_json TEXT NOT NULL DEFAULT '[]',
    is_featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Draft',
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS offers (
    id TEXT PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    title_en TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    description_en TEXT NOT NULL,
    description_ar TEXT NOT NULL,
    discount_percent REAL,
    starts_at TEXT NOT NULL,
    ends_at TEXT NOT NULL,
    banner_image_url TEXT,
    is_featured INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'Draft',
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    country_code TEXT NOT NULL DEFAULT '+20',
    notes TEXT,
    is_deleted INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiries (
    id TEXT PRIMARY KEY,
    reference_number TEXT NOT NULL UNIQUE,
    idempotency_key TEXT UNIQUE,
    customer_id TEXT NOT NULL REFERENCES customers(id),
    service_type TEXT NOT NULL,
    destination TEXT,
    check_in_date TEXT,
    check_out_date TEXT,
    adults INTEGER NOT NULL DEFAULT 1,
    children INTEGER NOT NULL DEFAULT 0,
    infants INTEGER NOT NULL DEFAULT 0,
    rooms INTEGER NOT NULL DEFAULT 1,
    budget_amount REAL,
    budget_currency TEXT,
    message TEXT,
    source_page TEXT NOT NULL DEFAULT '/',
    campaign_attribution TEXT,
    flight_details_json TEXT,
    status TEXT NOT NULL DEFAULT 'New',
    assigned_staff_id TEXT REFERENCES staff_users(id),
    follow_up_date TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiry_notes (
    id TEXT PRIMARY KEY,
    inquiry_id TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
    author_staff_id TEXT NOT NULL,
    author_name TEXT NOT NULL,
    content TEXT NOT NULL,
    channel TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS inquiry_status_history (
    id TEXT PRIMARY KEY,
    inquiry_id TEXT NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
    from_status TEXT NOT NULL,
    to_status TEXT NOT NULL,
    changed_by_name TEXT NOT NULL,
    reason TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    reference_number TEXT NOT NULL UNIQUE,
    inquiry_id TEXT NOT NULL REFERENCES inquiries(id),
    customer_id TEXT NOT NULL REFERENCES customers(id),
    service_type TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending',
    quoted_amount REAL,
    currency_code TEXT DEFAULT 'EGP',
    travel_start TEXT,
    travel_end TEXT,
    supplier_confirmed INTEGER NOT NULL DEFAULT 0,
    supplier_reference TEXT,
    cancellation_reason TEXT,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS page_contents (
    slug TEXT PRIMARY KEY,
    title_en TEXT NOT NULL,
    title_ar TEXT NOT NULL,
    body_en TEXT NOT NULL,
    body_ar TEXT NOT NULL,
    sections_json TEXT NOT NULL DEFAULT '{}',
    seo_json TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS faq_items (
    id TEXT PRIMARY KEY,
    question_en TEXT NOT NULL,
    question_ar TEXT NOT NULL,
    answer_en TEXT NOT NULL,
    answer_ar TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS testimonials (
    id TEXT PRIMARY KEY,
    author_name TEXT NOT NULL,
    author_role_en TEXT,
    author_role_ar TEXT,
    quote_en TEXT NOT NULL,
    quote_ar TEXT NOT NULL,
    is_verified INTEGER NOT NULL DEFAULT 0,
    is_published INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS media_assets (
    id TEXT PRIMARY KEY,
    file_name TEXT NOT NULL,
    storage_key TEXT NOT NULL UNIQUE,
    content_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL,
    public_url TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general',
    alt_text_en TEXT,
    alt_text_ar TEXT,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    link_href TEXT,
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activity_logs (
    id TEXT PRIMARY KEY,
    actor_email TEXT NOT NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_inquiries_status ON inquiries(status);
  CREATE INDEX IF NOT EXISTS idx_inquiries_service ON inquiries(service_type);
  CREATE INDEX IF NOT EXISTS idx_inquiries_created ON inquiries(created_at DESC);
  CREATE INDEX IF NOT EXISTS idx_hotels_status ON hotels(status, is_deleted);
  CREATE INDEX IF NOT EXISTS idx_trips_status ON trips(status, is_deleted);
  CREATE INDEX IF NOT EXISTS idx_cars_status ON cars(status, is_deleted);
`);

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function seedFactualDefaults(): void {
  const now = new Date().toISOString();
  const hasSettings = db.prepare('SELECT id FROM business_settings WHERE id = 1').get();
  if (!hasSettings) {
    db.prepare(`
      INSERT INTO business_settings (
        id, business_name_en, business_name_ar, tagline_en, tagline_ar,
        address_en, address_ar, phone, whatsapp_number, email, website_url,
        default_locale, default_currency, business_hours_en, business_hours_ar,
        social_links_json, payment_enabled, verified_latitude, verified_longitude, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      1,
      'Adnan Tours',
      'عدنان تورز',
      'Your gateway to Egypt and beyond.',
      'بوابتك إلى مصر والعالم.',
      'Sarayat El Maadi, Street 5, Building 3B, Ground Floor, Cairo, Egypt',
      'سرايات المعادي، شارع 5، عمارة 3ب، الدور الأرضي، القاهرة، مصر',
      '01114141014',
      '201114141014',
      'info@adnan-tours.com',
      'https://www.adnan-tours.com/',
      'ar',
      'EGP',
      'Sunday – Thursday · 9:00 AM – 6:00 PM',
      'الأحد – الخميس · ٩:٠٠ صباحاً – ٦:٠٠ مساءً',
      '{}',
      0,
      null,
      null,
      now,
    );
  }

  const seedPages = [
    {
      slug: 'about',
      titleEn: 'About Adnan Tours',
      titleAr: 'عن شركة عدنان تورز',
      bodyEn:
        'Adnan Tours operates from Sarayat El Maadi, Cairo, Egypt, coordinating hotel stays, curated tours, car rentals, and flight inquiries with direct human follow-up and transparent booking confirmation.',
      bodyAr:
        'تعمل شركة عدنان تورز من مقرها في سرايات المعادي بالقاهرة لتنسيق حجوزات الفنادق، البرامج السياحية، تأجير السيارات، واستفسارات الطيران بمتابعة شخصية وشفافية كاملة في التأكيد.',
      sections: JSON.stringify({
        missionEn: 'Deliver reliable, transparent travel planning tailored to each guest without automated guesswork.',
        missionAr: 'تقديم تخطيط سفر موثوق وشفاف مصمم حسب احتياج كل مسافر مع متابعة بشرية مباشرة.',
        visionEn: 'Be a trusted gateway connecting travelers from Cairo to destinations across Egypt and worldwide.',
        visionAr: 'أن نكون بوابتك الموثوقة لربط المسافرين من القاهرة إلى مصر والعالم.',
      }),
    },
    {
      slug: 'privacy',
      titleEn: 'Privacy Policy',
      titleAr: 'سياسة الخصوصية',
      bodyEn:
        'Contact information and travel preferences submitted through Adnan Tours are used solely to review supplier availability, prepare requested quotations, and coordinate confirmed itineraries.',
      bodyAr:
        'تُستخدم بيانات التواصل وتفاصيل السفر المقدمة عبر عدنان تورز حصرياً لمراجعة التوافر لدى الموردين وإعداد عروض الأسعار المطلوبة وتنسيق الحجوزات المؤكدة.',
      sections: JSON.stringify({}),
    },
    {
      slug: 'terms',
      titleEn: 'Terms & Conditions',
      titleAr: 'الشروط والأحكام',
      bodyEn:
        'Website inquiry submissions do not constitute a confirmed supplier reservation or financial payment. Reservations become binding only after written confirmation from an authorized Adnan Tours specialist.',
      bodyAr:
        'لا يُعد إرسال طلب الاستفسار عبر الموقع حجزاً مؤكداً أو التزاماً مالياً. تصبح الحجوزات مؤكدة فقط بعد المراجعة والتأكيد الكتابي من مستشار عدنان تورز والمورد.',
      sections: JSON.stringify({}),
    },
  ];

  const insertPage = db.prepare(`
    INSERT OR IGNORE INTO page_contents (slug, title_en, title_ar, body_en, body_ar, sections_json, seo_json, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, '{}', ?)
  `);
  for (const p of seedPages) {
    insertPage.run(p.slug, p.titleEn, p.titleAr, p.bodyEn, p.bodyAr, p.sections, now);
  }

  // Optional environment-driven initial Super Admin provisioning (never hardcoded)
  const bootEmail = (process.env.ADMIN_BOOTSTRAP_EMAIL ?? '').trim().toLowerCase();
  const bootPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD ?? '';
  if (bootEmail && bootPassword.length >= 8) {
    const existing = db.prepare('SELECT id FROM staff_users WHERE email = ?').get(bootEmail);
    if (!existing) {
      db.prepare(`
        INSERT INTO staff_users (id, email, full_name, role, password_hash, is_active, failed_attempts, created_at, updated_at)
        VALUES (?, ?, ?, 'Super Admin', ?, 1, 0, ?, ?)
      `).run(crypto.randomUUID(), bootEmail, 'Adnan Tours Administrator', hashPassword(bootPassword), now, now);
    }
  }
}
