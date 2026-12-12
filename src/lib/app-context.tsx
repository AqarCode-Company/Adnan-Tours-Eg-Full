import React, { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import type { BusinessSettings, Locale, StaffUser } from './types';

export interface ToastItem {
  id: string;
  tone: 'success' | 'error' | 'info';
  message: string;
}

const FACTUAL_FALLBACK_SETTINGS: BusinessSettings = {
  businessNameEn: 'Adnan Tours',
  businessNameAr: 'عدنان تورز',
  taglineEn: 'Your gateway to Egypt and beyond.',
  taglineAr: 'بوابتك إلى مصر والعالم.',
  addressEn: 'Sarayat El Maadi, Street 5, Building 3B, Ground Floor, Cairo, Egypt',
  addressAr: 'سرايات المعادي، شارع 5، عمارة 3ب، الدور الأرضي، القاهرة، مصر',
  phone: '01114141014',
  whatsAppNumber: '201114141014',
  email: 'info@adnan-tours.com',
  websiteUrl: 'https://www.adnan-tours.com/',
  defaultLocale: 'ar',
  defaultCurrency: 'EGP',
  businessHoursEn: 'Sunday – Thursday · 9:00 AM – 6:00 PM',
  businessHoursAr: 'الأحد – الخميس · ٩:٠٠ صباحاً – ٦:٠٠ مساءً',
  socialLinks: {},
  paymentEnabled: false,
  verifiedLatitude: null,
  verifiedLongitude: null,
};

interface AppContextValue {
  locale: Locale;
  isRtl: boolean;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  isDark: boolean;
  toggleTheme: () => void;
  settings: BusinessSettings;
  refreshSettings: () => Promise<void>;
  toasts: ToastItem[];
  pushToast: (tone: ToastItem['tone'], message: string) => void;
  cookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;
  // Staff Auth (token stored exclusively in JS memory)
  user: StaffUser | null;
  accessToken: string | null;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  bootstrapAdmin: (fullName: string, email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = localStorage.getItem('adnan_locale');
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('adnan_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    } catch {
      return false;
    }
  });

  const [settings, setSettings] = useState<BusinessSettings>(FACTUAL_FALLBACK_SETTINGS);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  // Access token kept strictly in JS memory (never localStorage or sessionStorage)
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [user, setUser] = useState<StaffUser | null>(null);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('adnan_locale', locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('adnan_theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDark]);

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'adnan_theme' && e.newValue) {
        setIsDark(e.newValue === 'dark');
      }
      if (e.key === 'adnan_locale' && (e.newValue === 'ar' || e.newValue === 'en')) {
        setLocaleState(e.newValue);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/public/settings');
      if (res.ok) {
        const data = (await res.json()) as BusinessSettings;
        if (data?.businessNameEn) setSettings(data);
      }
    } catch {
      // fallback remains
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  const setLocale = useCallback((loc: Locale) => {
    setLocaleState(loc);
  }, []);

  const toggleLocale = useCallback(() => {
    setLocaleState((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDark((prev) => !prev);
  }, []);

  const pushToast = useCallback((tone: ToastItem['tone'], message: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, tone, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    try {
      const res = await fetch('/api/v1/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.detail || data?.title || 'Sign in failed.' };
      }
      setAccessToken(data.accessToken);
      setUser(data.user);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error while signing in.' };
    }
  }, []);

  const bootstrapAdmin = useCallback(async (fullName: string, email: string, password: string) => {
    try {
      const res = await fetch('/api/v1/auth/bootstrap-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        return { ok: false, error: data?.detail || data?.title || 'Initial setup failed.' };
      }
      setAccessToken(data.accessToken);
      setUser(data.user);
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error during initial setup.' };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAccessToken(null);
    setUser(null);
  }, []);

  const hasPermission = useCallback(
    (permission: string) => {
      return Boolean(user?.permissions?.includes(permission));
    },
    [user],
  );

  const apiFetch = useCallback(
    async <T = unknown,>(path: string, init: RequestInit = {}): Promise<T> => {
      const headers = new Headers(init.headers ?? {});
      if (!headers.has('Content-Type') && init.body && typeof init.body === 'string') {
        headers.set('Content-Type', 'application/json');
      }
      if (accessToken) {
        headers.set('Authorization', `Bearer ${accessToken}`);
      }
      const res = await fetch(path.startsWith('/api') ? path : `/api/v1${path}`, {
        ...init,
        headers,
      });
      if (res.status === 401) {
        setAccessToken(null);
        setUser(null);
        throw new Error('Session expired. Please sign in again.');
      }
      if (res.status === 204) {
        return undefined as T;
      }
      const text = await res.text();
      const data = text ? JSON.parse(text) : null;
      if (!res.ok) {
        throw new Error(data?.detail || data?.title || `Request failed (${res.status})`);
      }
      return data as T;
    },
    [accessToken],
  );

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          locale,
          isRtl: locale === 'ar',
          setLocale,
          toggleLocale,
          isDark,
          toggleTheme,
          settings,
          refreshSettings,
          toasts,
          pushToast,
          cookieModalOpen,
          setCookieModalOpen,
          user,
          accessToken,
          login,
          bootstrapAdmin,
          logout,
          hasPermission,
          apiFetch,
        }}
      >
        {children}

        <div
          aria-live="polite"
          className="fixed top-4 end-4 z-[90] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
        >
          <AnimatePresence>
            {toasts.map((t) => (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -12, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className={`pointer-events-auto rounded-xl border px-4 py-3 text-sm font-medium shadow-xl backdrop-blur-md ${
                  t.tone === 'error'
                    ? 'bg-red-950/95 text-red-50 border-red-700'
                    : t.tone === 'success'
                      ? 'bg-[#10243a] text-[#f7f4ed] border-[#4c8c8a]'
                      : 'bg-white/95 dark:bg-[#10243a]/95 text-[#252b31] dark:text-[#f7f4ed] border-[#d9c8a7]/60'
                }`}
              >
                {t.message}
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
