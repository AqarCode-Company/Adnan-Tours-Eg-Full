import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Copy,
  MessageCircle,
  Moon,
  Plane,
  Search,
  Send,
  Sun,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useApp } from '../lib/app-context';
import { AppLink } from '../lib/router';
import { EASE_LUXURY, SPRING_SNAPPY } from './MotionPrimitives';
import { DatePickerField, NumberStepper, SelectField } from './FormControls';

export function BrandWordmark({ compact = false }: { compact?: boolean }) {
  const { locale, settings } = useApp();
  const isAr = locale === 'ar';
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0">
      <motion.span
        whileHover={{ rotate: -4, scale: 1.04 }}
        transition={SPRING_SNAPPY}
        aria-hidden="true"
        className="w-8 h-8 rounded-xl flex items-center justify-center bg-[#10243a] dark:bg-[#d9c8a7] text-[#d9c8a7] dark:text-[#10243a] shrink-0 shadow-xs"
      >
        <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="2">
          <path d="M3 17l9-12 9 12H3z" />
          <path d="M8.5 17L12 11.5 15.5 17" />
        </svg>
      </motion.span>
      <span className="flex flex-col leading-none">
        <span className="font-display font-bold text-lg tracking-tight text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? settings.businessNameAr : settings.businessNameEn}
        </span>
        {!compact && (
          <span className="text-[11px] font-medium text-[#5a636c] dark:text-[#b5c0cc] mt-0.5">
            {isAr ? settings.businessNameEn : settings.businessNameAr}
          </span>
        )}
      </span>
    </span>
  );
}

export function ThemeToggleSwitch({ className = '' }: { className?: string }) {
  const { isDark, toggleTheme, locale } = useApp();
  const label =
    locale === 'ar'
      ? isDark
        ? 'التبديل إلى الوضع النهاري'
        : 'التبديل إلى الوضع الداكن'
      : isDark
        ? 'Switch to light mode'
        : 'Switch to dark mode';

  return (
    <motion.button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      title={label}
      whileTap={{ scale: 0.96 }}
      onClick={toggleTheme}
      className={`group inline-flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-[#10243a]/15 dark:border-[#d9c8a7]/25 bg-white/85 dark:bg-[#0f2034] hover:border-[#4c8c8a] transition-colors shrink-0 ${className}`}
    >
      <Sun className={`w-3.5 h-3.5 transition-colors ${!isDark ? 'text-[#10243a]' : 'text-[#5a636c]'}`} />
      <span
        className={`relative w-8 h-4 rounded-full transition-colors ${
          isDark ? 'bg-[#4c8c8a]' : 'bg-[#10243a]/20'
        }`}
      >
        <motion.span
          layout
          transition={SPRING_SNAPPY}
          className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow ${
            isDark ? 'ltr:right-0.5 rtl:left-0.5' : 'ltr:left-0.5 rtl:right-0.5'
          }`}
        />
      </span>
      <Moon className={`w-3.5 h-3.5 transition-colors ${isDark ? 'text-[#d9c8a7]' : 'text-[#5a636c]'}`} />
    </motion.button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const toneMap: Record<string, string> = {
    New: 'bg-[#10243a] text-[#f7f4ed] dark:bg-[#d9c8a7] dark:text-[#10243a]',
    Contacted: 'bg-[#4c8c8a]/15 text-[#1f5654] dark:text-[#86d2cf] border border-[#4c8c8a]/35',
    InProgress: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35',
    WaitingForCustomer: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35',
    Quoted: 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/35',
    Confirmed: 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/35',
    Published: 'bg-emerald-600/15 text-emerald-800 dark:text-emerald-300 border border-emerald-600/35',
    Pending: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/35',
    Draft: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30',
    Cancelled: 'bg-red-600/15 text-red-800 dark:text-red-300 border border-red-600/35',
    Archived: 'bg-red-600/15 text-red-800 dark:text-red-300 border border-red-600/35',
    Closed: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/30',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap ${
        toneMap[status] ?? 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
      }`}
    >
      {status}
    </span>
  );
}

export function Breadcrumbs({
  items,
}: {
  items: Array<{ label: string; to?: string }>;
}) {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center flex-wrap gap-1.5 text-xs text-[#5a636c] dark:text-[#b5c0cc] mb-6">
      {items.map((item, idx) => (
        <React.Fragment key={`${item.label}-${idx}`}>
          {idx > 0 && <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180 opacity-60" />}
          {item.to ? (
            <AppLink to={item.to} className="hover:text-[#10243a] dark:hover:text-[#d9c8a7] transition-colors">
              {item.label}
            </AppLink>
          ) : (
            <span className="font-semibold text-[#10243a] dark:text-[#f7f4ed]">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

export function EmptyState({
  title,
  description,
  actionLabel,
  actionTo = '/contact',
}: {
  title: string;
  description: string;
  actionLabel?: string;
  actionTo?: string;
}) {
  const { locale } = useApp();
  const isAr = locale === 'ar';
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45, ease: EASE_LUXURY }}
      className="adnan-card bg-white dark:bg-[#10243a] p-8 sm:p-12 text-center"
    >
      <div className="w-12 h-12 rounded-xl mx-auto mb-4 flex items-center justify-center bg-[#f7f4ed] dark:bg-[#0b1827] text-[#4c8c8a] border border-[#10243a]/10 dark:border-[#d9c8a7]/20">
        <Search className="w-5 h-5" />
      </div>
      <h3 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed] mb-2">{title}</h3>
      <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] max-w-md mx-auto mb-6 leading-relaxed">
        {description}
      </p>
      {actionLabel && (
        <AppLink
          to={actionTo}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          {actionLabel}
        </AppLink>
      )}
      <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-4">
        {isAr
          ? 'يتم نشر العروض المعتمدة فور تأكيد تفاصيلها من فريق عدنان تورز.'
          : 'Verified listings appear here immediately once published by the Adnan Tours desk.'}
      </p>
    </motion.div>
  );
}

interface InquiryFormProps {
  defaultServiceType?: 'Hotel' | 'Trip' | 'Car' | 'CustomPackage' | 'General';
  defaultDestination?: string;
  defaultCheckIn?: string;
  defaultCheckOut?: string;
  sourcePage?: string;
  compact?: boolean;
  title?: string;
}

export function InquiryForm({
  defaultServiceType = 'General',
  defaultDestination = '',
  defaultCheckIn = '',
  defaultCheckOut = '',
  sourcePage = '/',
  compact = false,
  title,
}: InquiryFormProps) {
  const { locale, settings, pushToast } = useApp();
  const isAr = locale === 'ar';

  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState<string>(defaultServiceType);
  const [destination, setDestination] = useState(defaultDestination);
  const [checkInDate, setCheckInDate] = useState(defaultCheckIn);
  const [checkOutDate, setCheckOutDate] = useState(defaultCheckOut);
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2 || phone.trim().length < 6 || !email.includes('@')) {
      setError(
        isAr
          ? 'يرجى إدخال الاسم الكامل، رقم الهاتف الصحيح، والبريد الإلكتروني.'
          : 'Please enter your full name, a valid phone number, and email address.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/public/inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          customerName,
          phone,
          email,
          serviceType,
          destination,
          checkInDate: checkInDate || null,
          checkOutDate: checkOutDate || null,
          adults,
          children,
          message,
          sourcePage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.detail || data?.title || (isAr ? 'تعذر إرسال الطلب.' : 'Could not submit inquiry.'));
        return;
      }
      setConfirmedRef(data.referenceNumber);
      pushToast(
        'success',
        isAr
          ? `تم استلام طلبك بنجاح · رقم المرجع ${data.referenceNumber}`
          : `Inquiry received · Reference ${data.referenceNumber}`,
      );
    } catch {
      setError(isAr ? 'حدث خطأ في الاتصال بالخادم.' : 'Network error submitting request.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedRef) {
    const waText = encodeURIComponent(
      isAr
        ? `مرحباً عدنان تورز، قمت بتقديم طلب استفسار رقم ${confirmedRef}`
        : `Hello Adnan Tours, I submitted inquiry reference ${confirmedRef}`,
    );
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRING_SNAPPY}
        className="rounded-2xl border border-[#4c8c8a] bg-white dark:bg-[#10243a] p-6 sm:p-8 shadow-lg"
      >
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#4c8c8a] shrink-0 mt-0.5" />
          <div>
            <h3 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {isAr ? 'تم استلام طلب السفر بنجاح' : 'Travel Request Received'}
            </h3>
            <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] mt-1">
              {isAr
                ? 'طلبك قيد المراجعة الآن لدى مستشاري عدنان تورز في المعادي لتأكيد التوافر والأسعار الدقيقة من الموردين.'
                : 'Our Cairo travel specialists are reviewing supplier availability and live rates before sending a formal quote.'}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/10 dark:border-[#d9c8a7]/20 p-4 flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <div className="text-xs uppercase tracking-wider text-[#5a636c] dark:text-[#b5c0cc]">
              {isAr ? 'رقم المرجع' : 'Reference Number'}
            </div>
            <div className="text-xl font-bold tabular-nums text-[#10243a] dark:text-[#d9c8a7]">
              {confirmedRef}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(confirmedRef);
              pushToast('info', isAr ? 'تم نسخ رقم المرجع' : 'Reference copied');
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#10243a]/20 dark:border-[#d9c8a7]/25 hover:border-[#4c8c8a]"
          >
            <Copy className="w-3.5 h-3.5" />
            {isAr ? 'نسخ' : 'Copy'}
          </button>
        </div>

        <div className="flex flex-wrap gap-3">
          <AppLink
            to={`/track?ref=${encodeURIComponent(confirmedRef)}`}
            className="px-4 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-semibold"
          >
            {isAr ? 'متابعة حالة الطلب' : 'Track Status'}
          </AppLink>
          <a
            href={`https://wa.me/${settings.whatsAppNumber}?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#4c8c8a] text-[#10243a] dark:text-[#f7f4ed] text-sm font-semibold hover:bg-[#4c8c8a]/10"
          >
            <MessageCircle className="w-4 h-4 text-[#4c8c8a]" />
            {isAr ? 'تواصل عبر واتساب' : 'Message on WhatsApp'}
          </a>
          <button
            type="button"
            onClick={() => {
              setConfirmedRef(null);
              setMessage('');
              setIdempotencyKey(crypto.randomUUID());
            }}
            className="px-4 py-2.5 text-sm text-[#5a636c] dark:text-[#b5c0cc] hover:underline"
          >
            {isAr ? 'إرسال طلب جديد' : 'New Request'}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="adnan-card bg-white dark:bg-[#10243a] p-6 sm:p-7 space-y-4"
    >
      {title && (
        <h3 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed]">{title}</h3>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 px-3.5 py-2.5 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]">
            {isAr ? 'الاسم الكامل *' : 'Full Name *'}
          </label>
          <input
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder={isAr ? 'مثال: أحمد محمود' : 'e.g. Ahmed Mahmoud'}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:border-[#4c8c8a]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]">
            {isAr ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
          </label>
          <input
            type="tel"
            required
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+20 11 1414 1014"
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:border-[#4c8c8a]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]">
            {isAr ? 'البريد الإلكتروني *' : 'Email Address *'}
          </label>
          <input
            type="email"
            required
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:border-[#4c8c8a]"
          />
        </div>

        <SelectField
          label={isAr ? 'نوع الخدمة' : 'Service Type'}
          value={serviceType}
          onChange={setServiceType}
          options={[
            { value: 'Hotel', label: isAr ? 'حجز فندق' : 'Hotel Stay' },
            { value: 'Trip', label: isAr ? 'برنامج سياحي / رحلة' : 'Trips & Tours' },
            { value: 'Car', label: isAr ? 'تأجير سيارة' : 'Car Rental' },
            { value: 'CustomPackage', label: isAr ? 'باقة سفر مخصصة' : 'Custom Package' },
            { value: 'General', label: isAr ? 'استفسار عام' : 'General Inquiry' },
          ]}
        />
      </div>

      {!compact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]">
              {isAr ? 'الوجهة المطلوبة' : 'Destination'}
            </label>
            <input
              type="text"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder={isAr ? 'القاهرة، الأقصر، شرم الشيخ...' : 'Cairo, Luxor, Red Sea...'}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:border-[#4c8c8a]"
            />
          </div>
          <DatePickerField
            label={isAr ? 'تاريخ الوصول' : 'Check-in / Start'}
            value={checkInDate}
            onChange={(next) => {
              setCheckInDate(next);
              if (checkOutDate && next && checkOutDate < next) {
                setCheckOutDate(next);
              }
            }}
            placeholderAr="اختر تاريخ الوصول"
            placeholderEn="Check-in date"
          />
          <DatePickerField
            label={isAr ? 'تاريخ المغادرة' : 'Check-out / End'}
            value={checkOutDate}
            onChange={setCheckOutDate}
            minDate={checkInDate || undefined}
            placeholderAr="اختر تاريخ المغادرة"
            placeholderEn="Check-out date"
            alignEnd
          />
        </div>
      )}

      <div className="grid grid-cols-2 gap-3.5">
        <NumberStepper
          label={isAr ? 'عدد البالغين' : 'Adults'}
          value={adults}
          onChange={setAdults}
          min={1}
          max={40}
        />
        <NumberStepper
          label={isAr ? 'عدد الأطفال' : 'Children'}
          value={children}
          onChange={setChildren}
          min={0}
          max={20}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold mb-1.5 text-[#252b31] dark:text-[#f7f4ed]">
          {isAr ? 'ملاحظات أو تفضيلات إضافية' : 'Preferences & Notes'}
        </label>
        <textarea
          rows={compact ? 2 : 3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            isAr
              ? 'أخبرنا عن فئة الغرفة، برنامج الزيارات المفضل، أو أي متطلبات خاصة...'
              : 'Tell us your room preference, pickup details, or custom itinerary requests...'
          }
          className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
        />
      </div>

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING_SNAPPY}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-bold hover:opacity-95 disabled:opacity-60 transition-opacity shadow-sm"
      >
        <Send className="w-4 h-4" />
        {submitting
          ? isAr
            ? 'جاري إرسال الطلب...'
            : 'Submitting Request...'
          : isAr
            ? 'إرسال طلب العرض والتوافر'
            : 'Submit Availability & Quote Request'}
      </motion.button>

      <p className="text-[11px] text-[#5a636c] dark:text-[#b5c0cc] leading-relaxed">
        {isAr
          ? 'لا يتم تحصيل أي مدفوعات إلكترونية الآن — يتم تأكيد الحجز فقط بعد مراجعة التوافر والأسعار معك.'
          : 'No online payment is charged on submission. Reservations are confirmed only after direct quote approval.'}
      </p>
    </form>
  );
}

export function FlightInquiryForm() {
  const { locale, settings, pushToast } = useApp();
  const isAr = locale === 'ar';

  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [tripType, setTripType] = useState<'RoundTrip' | 'OneWay'>('RoundTrip');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [cabinClass, setCabinClass] = useState('Economy');
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [infants, setInfants] = useState(0);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!origin.trim() || !destination.trim() || !customerName.trim() || !phone.trim() || !email.includes('@')) {
      setError(
        isAr
          ? 'يرجى استكمال مدينة المغادرة والوصول وبيانات التواصل.'
          : 'Please complete origin, destination, and valid contact details.',
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/v1/public/flight-inquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          tripType,
          origin,
          destination,
          departureDate: departureDate || null,
          returnDate: tripType === 'RoundTrip' ? returnDate || null : null,
          cabinClass,
          adults,
          children,
          infants,
          customerName,
          phone,
          email,
          message,
          sourcePage: '/flights',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.detail || data?.title || 'Validation failed.');
        return;
      }
      setConfirmedRef(data.referenceNumber);
      pushToast('success', `${isAr ? 'تم تسجيل طلب الطيران' : 'Flight inquiry logged'} · ${data.referenceNumber}`);
    } catch {
      setError(isAr ? 'حدث خطأ في الاتصال بالخادم.' : 'Network error submitting flight inquiry.');
    } finally {
      setSubmitting(false);
    }
  }

  if (confirmedRef) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRING_SNAPPY}
        className="rounded-2xl border border-[#4c8c8a] bg-white dark:bg-[#10243a] p-7 shadow-lg"
      >
        <div className="flex items-start gap-3 mb-4">
          <CheckCircle2 className="w-6 h-6 text-[#4c8c8a] shrink-0" />
          <div>
            <h3 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed]">
              {isAr ? 'تم تسجيل طلب حجز الطيران' : 'Flight Inquiry Logged'}
            </h3>
            <p className="text-sm text-[#5a636c] dark:text-[#b5c0cc] mt-1">
              {isAr
                ? 'سيقوم فريق الطيران بمراجعة جداول الرحلات الفعلية وتقديم أفضل الخيارات المتاحة.'
                : 'Our flight desk will check live airline availability and contact you with verified fare options.'}
            </p>
          </div>
        </div>
        <div className="rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] p-4 mb-4 flex items-center justify-between">
          <span className="text-lg font-bold tabular-nums text-[#10243a] dark:text-[#d9c8a7]">{confirmedRef}</span>
          <AppLink
            to={`/track?ref=${encodeURIComponent(confirmedRef)}`}
            className="text-xs font-semibold text-[#4c8c8a] hover:underline"
          >
            {isAr ? 'تتبع الطلب' : 'Track Inquiry'}
          </AppLink>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${settings.whatsAppNumber}?text=${encodeURIComponent(confirmedRef)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-semibold"
          >
            {isAr ? 'متابعة عبر واتساب' : 'Follow up via WhatsApp'}
          </a>
          <button
            type="button"
            onClick={() => {
              setConfirmedRef(null);
              setIdempotencyKey(crypto.randomUUID());
            }}
            className="px-4 py-2 text-xs text-[#5a636c] dark:text-[#b5c0cc]"
          >
            {isAr ? 'طلب رحلة أخرى' : 'Another Flight Request'}
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="adnan-card bg-white dark:bg-[#10243a] p-6 sm:p-8 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 pb-4">
        <div className="flex items-center gap-2">
          <Plane className="w-5 h-5 text-[#4c8c8a]" />
          <h3 className="text-lg font-bold text-[#10243a] dark:text-[#f7f4ed]">
            {isAr ? 'طلب أسعار ومواعيد الطيران' : 'Flight Schedule & Fare Request'}
          </h3>
        </div>
        <div className="inline-flex p-1 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/12 dark:border-[#d9c8a7]/20">
          {(['RoundTrip', 'OneWay'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTripType(t)}
              className={`relative z-10 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                tripType === t
                  ? 'text-[#f7f4ed] dark:text-[#10243a]'
                  : 'text-[#5a636c] dark:text-[#b5c0cc]'
              }`}
            >
              {tripType === t && (
                <motion.span
                  layoutId="flight-trip-type-pill"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-lg bg-[#10243a] dark:bg-[#d9c8a7] -z-10"
                />
              )}
              {t === 'RoundTrip' ? (isAr ? 'ذهاب وعودة' : 'Round-trip') : isAr ? 'ذهاب فقط' : 'One-way'}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 px-3.5 py-2.5 text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            {isAr ? 'مطار / مدينة المغادرة *' : 'Origin City / Airport *'}
          </label>
          <input
            type="text"
            required
            value={origin}
            onChange={(e) => setOrigin(e.target.value)}
            placeholder={isAr ? 'القاهرة (CAI)' : 'Cairo (CAI)'}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1.5">
            {isAr ? 'مطار / مدينة الوصول *' : 'Destination City / Airport *'}
          </label>
          <input
            type="text"
            required
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
            placeholder={isAr ? 'دبي، إسطنبول، جدة، الأقصر...' : 'Dubai, Istanbul, Riyadh, Luxor...'}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <DatePickerField
          label={isAr ? 'تاريخ الذهاب' : 'Departure Date'}
          value={departureDate}
          onChange={(next) => {
            setDepartureDate(next);
            if (returnDate && next && returnDate < next) {
              setReturnDate(next);
            }
          }}
          placeholderAr="تاريخ الذهاب"
          placeholderEn="Departure date"
        />
        {tripType === 'RoundTrip' && (
          <DatePickerField
            label={isAr ? 'تاريخ العودة' : 'Return Date'}
            value={returnDate}
            onChange={setReturnDate}
            minDate={departureDate || undefined}
            placeholderAr="تاريخ العودة"
            placeholderEn="Return date"
          />
        )}
        <SelectField
          label={isAr ? 'درجة السفر' : 'Cabin Class'}
          value={cabinClass}
          onChange={setCabinClass}
          options={[
            { value: 'Economy', label: isAr ? 'الدرجة السياحية' : 'Economy' },
            { value: 'PremiumEconomy', label: isAr ? 'السياحية المميزة' : 'Premium Economy' },
            { value: 'Business', label: isAr ? 'درجة الأعمال' : 'Business' },
            { value: 'First', label: isAr ? 'الدرجة الأولى' : 'First Class' },
          ]}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <NumberStepper
          label={isAr ? 'بالغين' : 'Adults'}
          value={adults}
          onChange={setAdults}
          min={1}
          max={20}
        />
        <NumberStepper
          label={isAr ? 'أطفال' : 'Children'}
          value={children}
          onChange={setChildren}
          min={0}
          max={15}
        />
        <NumberStepper
          label={isAr ? 'رضع' : 'Infants'}
          value={infants}
          onChange={setInfants}
          min={0}
          max={10}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15">
        <input
          type="text"
          required
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          placeholder={isAr ? 'الاسم الكامل *' : 'Full Name *'}
          className="px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
        />
        <input
          type="tel"
          required
          dir="ltr"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder={isAr ? 'رقم الهاتف / واتساب *' : 'Phone / WhatsApp *'}
          className="px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
        />
        <input
          type="email"
          required
          dir="ltr"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email *"
          className="px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
        />
      </div>

      <textarea
        rows={2}
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        placeholder={isAr ? 'تفضيلات شركات الطيران أو الأمتعة أو مواعيد مرنة...' : 'Airline preferences, baggage needs, or flexible dates...'}
        className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20"
      />

      <motion.button
        type="submit"
        disabled={submitting}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        transition={SPRING_SNAPPY}
        className="w-full py-3 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-bold hover:opacity-95 disabled:opacity-60 shadow-sm"
      >
        {submitting
          ? isAr
            ? 'جاري الإرسال...'
            : 'Submitting...'
          : isAr
            ? 'إرسال طلب تسعير الطيران'
            : 'Request Live Airline Fare Check'}
      </motion.button>
    </form>
  );
}
