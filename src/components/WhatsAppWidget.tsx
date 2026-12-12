import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Building2,
  Car,
  Compass,
  ExternalLink,
  MessageCircle,
  Plane,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../lib/app-context';
import { useRouter } from '../lib/router';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface QuickTemplate {
  id: string;
  icon: React.ComponentType<{ className?: string }>;
  labelAr: string;
  labelEn: string;
  msgAr: string;
  msgEn: string;
}

const QUICK_TEMPLATES: QuickTemplate[] = [
  {
    id: 'hotel',
    icon: Building2,
    labelAr: 'حجز فندق وتوافر الغرف',
    labelEn: 'Hotel availability & rates',
    msgAr: 'مرحباً عدنان تورز، أود الاستفسار عن توافر وأسعار حجز فندق (المدينة / التاريخ / عدد الأفراد): ',
    msgEn: 'Hello Adnan Tours, I would like to check hotel availability and rates (City / Dates / Guests): ',
  },
  {
    id: 'trip',
    icon: Compass,
    labelAr: 'برنامج سياحي أو رحلة',
    labelEn: 'Trips & custom tour',
    msgAr: 'مرحباً عدنان تورز، أرغب في الاستفسار عن برنامج رحلة سياحية (الوجهة / المدة / عدد الأفراد): ',
    msgEn: 'Hello Adnan Tours, I am interested in a guided trip or tour package (Destination / Days / Guests): ',
  },
  {
    id: 'car',
    icon: Car,
    labelAr: 'تأجير سيارة أو استقبال مطار',
    labelEn: 'Car rental & airport pickup',
    msgAr: 'مرحباً عدنان تورز، أود الاستفسار عن تأجير سيارة أو خدمة استقبال المطار (الفئة / التاريخ): ',
    msgEn: 'Hello Adnan Tours, I need a car rental or private airport transfer quote (Vehicle / Dates): ',
  },
  {
    id: 'flight',
    icon: Plane,
    labelAr: 'أسعار ومواعيد الطيران',
    labelEn: 'Live airline fare check',
    msgAr: 'مرحباً عدنان تورز، أرجو فحص مواعيد وأسعار تذاكر الطيران (من / إلى / التواريخ / الدرجة): ',
    msgEn: 'Hello Adnan Tours, could you check live airline fares and schedules (From / To / Dates / Cabin): ',
  },
];

export function WhatsAppWidget() {
  const { locale, settings } = useApp();
  const { pathname } = useRouter();
  const isAr = locale === 'ar';

  const [open, setOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>('hotel');
  const [message, setMessage] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Sync suggested initial template with the active public section or language change
  useEffect(() => {
    const contextId = pathname.startsWith('/flights')
      ? 'flight'
      : pathname.startsWith('/cars')
        ? 'car'
        : pathname.startsWith('/trips')
          ? 'trip'
          : 'hotel';
    setSelectedId(contextId);
    const tpl = QUICK_TEMPLATES.find((t) => t.id === contextId) ?? QUICK_TEMPLATES[0];
    setMessage(isAr ? tpl.msgAr : tpl.msgEn);
  }, [isAr, pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointer = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [open]);

  const cleanWhatsAppNumber = useMemo(
    () => (settings.whatsAppNumber || '201114141014').replace(/\D/g, ''),
    [settings.whatsAppNumber],
  );

  const fallbackGreeting = isAr
    ? 'مرحباً فريق عدنان تورز، أود الاستفسار عن خدمات السفر والحجز.'
    : 'Hello Adnan Tours team, I would like to inquire about your travel services.';

  const waHref = `https://wa.me/${cleanWhatsAppNumber}?text=${encodeURIComponent(
    message.trim() || fallbackGreeting,
  )}`;

  function handleSelectTemplate(tpl: QuickTemplate) {
    setSelectedId(tpl.id);
    setMessage(isAr ? tpl.msgAr : tpl.msgEn);
  }

  return (
    <div ref={wrapperRef} className="fixed bottom-5 end-5 z-[60] flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={isAr ? 'محادثة واتساب السريعة' : 'WhatsApp Quick Inquiry'}
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.95 }}
            transition={SPRING_SNAPPY}
            className="w-[min(calc(100vw-2rem),360px)] rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/25 shadow-2xl overflow-hidden origin-bottom-right rtl:origin-bottom-left"
          >
            {/* Header */}
            <div className="bg-[#10243a] text-[#f7f4ed] px-4 py-3.5 flex items-center justify-between gap-3 border-b border-white/10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#4c8c8a] text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#d9c8a7] truncate">
                    {isAr ? settings.businessNameAr : settings.businessNameEn}
                  </div>
                  <div className="text-[11px] text-white/75 truncate">
                    {isAr ? settings.businessHoursAr : settings.businessHoursEn}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={isAr ? 'إغلاق نافذة واتساب' : 'Close WhatsApp widget'}
                className="p-1.5 rounded-lg text-white/75 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto">
              {/* Welcome Note */}
              <div className="rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/10 dark:border-[#d9c8a7]/15 p-3 text-xs leading-relaxed text-[#252b31] dark:text-[#f7f4ed]">
                {isAr
                  ? 'أهلاً بك في عدنان تورز. اختر موضوع الاستفسار أو اكتب تفاصيل رحلتك للتواصل الفوري مع مستشارينا في المعادي:'
                  : 'Welcome to Adnan Tours. Choose a quick topic below or customize your message to chat directly with our Maadi desk:'}
              </div>

              {/* Quick Pre-filled Templates */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-bold text-[#5a636c] dark:text-[#b5c0cc]">
                  {isAr ? 'رسائل جاهزة سريعة' : 'Quick Inquiry Templates'}
                </div>
                <div className="grid grid-cols-1 gap-1.5">
                  {QUICK_TEMPLATES.map((tpl) => {
                    const Icon = tpl.icon;
                    const active = selectedId === tpl.id;
                    return (
                      <motion.button
                        key={tpl.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => handleSelectTemplate(tpl)}
                        className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-start border transition-colors ${
                          active
                            ? 'bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] border-transparent shadow-xs'
                            : 'bg-[#f7f4ed]/70 dark:bg-[#0b1827]/70 text-[#252b31] dark:text-[#f7f4ed] border-[#10243a]/10 dark:border-[#d9c8a7]/15 hover:border-[#4c8c8a]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Icon
                            className={`w-3.5 h-3.5 shrink-0 ${
                              active ? 'text-[#d9c8a7] dark:text-[#10243a]' : 'text-[#4c8c8a]'
                            }`}
                          />
                          <span className="truncate">{isAr ? tpl.labelAr : tpl.labelEn}</span>
                        </span>
                        <Send className="w-3 h-3 shrink-0 opacity-65 rtl:rotate-180" />
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* Editable Message Box */}
              <div>
                <label className="block text-[11px] font-bold text-[#5a636c] dark:text-[#b5c0cc] mb-1.5">
                  {isAr ? 'رسالتك (يمكنك التعديل قبل الإرسال)' : 'Your Message (Editable)'}
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isAr ? 'اكتب استفسارك هنا...' : 'Write your travel inquiry...'}
                  className="w-full px-3 py-2 rounded-xl text-xs bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:outline-none focus:border-[#4c8c8a] resize-none"
                />
              </div>

              {/* Direct WhatsApp Launch Link */}
              <motion.a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                transition={SPRING_SNAPPY}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#4c8c8a] text-white text-xs font-bold hover:opacity-95 transition-opacity shadow-sm"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{isAr ? 'بدء المحادثة على واتساب' : 'Open WhatsApp Chat'}</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-80" />
              </motion.a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={isAr ? 'تواصل عبر واتساب' : 'Chat on WhatsApp'}
        whileHover={{ y: -3, scale: 1.03 }}
        whileTap={{ scale: 0.95 }}
        transition={SPRING_SNAPPY}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#10243a] dark:bg-[#4c8c8a] text-white border border-[#d9c8a7]/35 shadow-xl"
      >
        <span className="relative flex items-center justify-center">
          {open ? (
            <X className="w-5 h-5 text-[#d9c8a7] dark:text-white" />
          ) : (
            <MessageCircle className="w-5 h-5 text-[#d9c8a7] dark:text-white" />
          )}
          {!open && (
            <span
              aria-hidden="true"
              className="absolute -top-0.5 -end-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#10243a] dark:ring-[#4c8c8a]"
            />
          )}
        </span>
        <span className="hidden sm:inline text-xs font-bold">
          {open ? (isAr ? 'إغلاق' : 'Close') : isAr ? 'واتساب مباشر' : 'WhatsApp'}
        </span>
      </motion.button>
    </div>
  );
}
