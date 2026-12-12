import React, { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Activity,
  Bell,
  Building2,
  CalendarCheck,
  Car,
  Compass,
  ExternalLink,
  FileText,
  Globe,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Search,
  Settings,
  Shield,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { AppLink, navigate, useRouter } from '../../lib/router';
import { BrandWordmark, ThemeToggleSwitch } from '../../components/InquiryWidgets';
import { ModalPresence, PageTransition, SPRING_SNAPPY } from '../../components/MotionPrimitives';

interface NavEntry {
  to: string;
  labelAr: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
}

const NAV_ITEMS: NavEntry[] = [
  { to: '/dashboard', labelAr: 'نظرة عامة', labelEn: 'Overview', icon: LayoutDashboard, permission: 'inquiries.read' },
  { to: '/dashboard/inquiries', labelAr: 'الاستفسارات', labelEn: 'Inquiries', icon: Inbox, permission: 'inquiries.read' },
  { to: '/dashboard/flights', labelAr: 'مكتب الطيران', labelEn: 'Flight Desk', icon: Plane, permission: 'inquiries.read' },
  { to: '/dashboard/bookings', labelAr: 'الحجوزات', labelEn: 'Bookings', icon: CalendarCheck, permission: 'bookings.read' },
  { to: '/dashboard/customers', labelAr: 'العملاء', labelEn: 'Customers', icon: Users, permission: 'customers.read' },
  { to: '/dashboard/hotels', labelAr: 'الفنادق', labelEn: 'Hotels', icon: Building2, permission: 'hotels.update' },
  { to: '/dashboard/trips', labelAr: 'الرحلات', labelEn: 'Trips', icon: Compass, permission: 'trips.update' },
  { to: '/dashboard/cars', labelAr: 'السيارات', labelEn: 'Cars', icon: Car, permission: 'cars.manage' },
  { to: '/dashboard/offers', labelAr: 'العروض', labelEn: 'Offers', icon: Sparkles, permission: 'offers.manage' },
  { to: '/dashboard/cms', labelAr: 'المحتوى والوجهات', labelEn: 'CMS & FAQs', icon: FileText, permission: 'content.manage' },
  { to: '/dashboard/media', labelAr: 'مكتبة الصور', labelEn: 'Media', icon: ImageIcon, permission: 'media.manage' },
  { to: '/dashboard/reports', labelAr: 'التقارير والسجل', labelEn: 'Reports & Audit', icon: Activity, permission: 'audit.read' },
  { to: '/dashboard/users', labelAr: 'المستخدمون والصلاحيات', labelEn: 'Users & Roles', icon: Shield, permission: 'users.manage' },
  { to: '/dashboard/settings', labelAr: 'إعدادات الشركة', labelEn: 'Settings', icon: Settings, permission: 'settings.manage' },
];

export function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, accessToken, logout, hasPermission, locale, toggleLocale, apiFetch } = useApp();
  const { pathname } = useRouter();
  const isAr = locale === 'ar';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [notifications, setNotifications] = useState<
    Array<{ id: string; title: string; message: string; linkHref: string | null; isRead: boolean; createdAtUtc: string }>
  >([]);

  useEffect(() => {
    if (!user || !accessToken) {
      navigate('/dashboard/login', true);
    }
  }, [user, accessToken]);

  useEffect(() => {
    if (!accessToken) return;
    apiFetch<typeof notifications>('/admin/notifications')
      .then((list) => setNotifications(Array.isArray(list) ? list : []))
      .catch(() => {});
  }, [accessToken, apiFetch, pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!user || !accessToken) {
    return null;
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const visibleNav = NAV_ITEMS.filter((item) => !item.permission || hasPermission(item.permission));
  const filteredQuickNav = visibleNav.filter((item) => {
    if (!searchText.trim()) return true;
    const q = searchText.trim().toLowerCase();
    return item.labelEn.toLowerCase().includes(q) || item.labelAr.includes(q);
  });

  async function markAllRead() {
    try {
      await apiFetch('/admin/notifications/read-all', { method: 'POST' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {
      // ignore
    }
  }

  return (
    <div className="min-h-screen flex bg-[#f7f4ed] dark:bg-[#0b1827] text-[#252b31] dark:text-[#f7f4ed]">
      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-xs z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 start-0 z-50 w-64 shrink-0 bg-[#10243a] text-[#f7f4ed] border-e border-white/10 flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : 'ltr:-translate-x-full rtl:translate-x-full lg:ltr:translate-x-0 lg:rtl:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <AppLink to="/dashboard" className="text-[#f7f4ed]">
            <span className="font-display text-xl font-bold text-[#d9c8a7]">
              {isAr ? 'عدنان تورز — الإدارة' : 'Adnan Tours'}
            </span>
          </AppLink>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = item.to === '/dashboard' ? pathname === '/dashboard' : pathname.startsWith(item.to);
            return (
              <AppLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  active ? 'text-[#10243a]' : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="dashboard-sidebar-active"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-xl bg-[#d9c8a7] shadow-xs"
                  />
                )}
                <Icon className="relative z-10 w-4 h-4 shrink-0" />
                <span className="relative z-10">{isAr ? item.labelAr : item.labelEn}</span>
              </AppLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs space-y-2">
          <div className="font-semibold text-[#d9c8a7] truncate">{user.fullName}</div>
          <div className="text-white/65 truncate">{user.roles.join(', ')}</div>
          <AppLink
            to="/"
            className="inline-flex items-center gap-1.5 text-white/80 hover:text-[#d9c8a7] pt-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{isAr ? 'عرض الموقع العام' : 'View Public Site'}</span>
          </AppLink>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 bg-white/95 dark:bg-[#10243a]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 rounded-xl border border-[#10243a]/15 dark:border-[#d9c8a7]/25"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="lg:hidden">
              <BrandWordmark compact />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs text-[#5a636c] dark:text-[#b5c0cc] bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 hover:border-[#4c8c8a] transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{isAr ? 'بحث سريع في اللوحة...' : 'Quick jump...'}</span>
              <kbd className="text-[10px] px-1.5 py-0.5 rounded-md border border-current/20 opacity-75">⌘K</kbd>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <ThemeToggleSwitch />

            <button
              type="button"
              onClick={toggleLocale}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#10243a]/15 dark:border-[#d9c8a7]/25 bg-[#f7f4ed] dark:bg-[#0b1827] hover:border-[#4c8c8a] transition-colors"
            >
              <Globe className="w-3.5 h-3.5 text-[#4c8c8a]" />
              <span>{isAr ? 'EN' : 'عربي'}</span>
            </button>

            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => setNotifOpen((v) => !v)}
                className="relative p-2 rounded-xl border border-[#10243a]/15 dark:border-[#d9c8a7]/25 bg-[#f7f4ed] dark:bg-[#0b1827] hover:border-[#4c8c8a] transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={SPRING_SNAPPY}
                    className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 rounded-md bg-[#4c8c8a] text-white text-[10px] font-bold flex items-center justify-center tabular-nums"
                  >
                    {unreadCount}
                  </motion.span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={SPRING_SNAPPY}
                    className="absolute end-0 mt-2 w-80 rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/15 dark:border-[#d9c8a7]/25 shadow-2xl z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between">
                      <span className="text-xs font-bold">{isAr ? 'التنبيهات' : 'Notifications'}</span>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllRead}
                          className="text-[11px] font-semibold text-[#4c8c8a] hover:underline"
                        >
                          {isAr ? 'تحديد الكل كمقروء' : 'Mark all read'}
                        </button>
                      )}
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-[#10243a]/10 dark:divide-[#d9c8a7]/10">
                      {notifications.length === 0 ? (
                        <div className="p-4 text-xs text-[#5a636c] dark:text-[#b5c0cc]">
                          {isAr ? 'لا توجد تنبيهات جديدة.' : 'No notifications yet.'}
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              if (n.linkHref) navigate(n.linkHref);
                            }}
                            className={`w-full text-start p-3.5 text-xs hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827] transition-colors ${
                              n.isRead ? 'opacity-70' : 'font-semibold'
                            }`}
                          >
                            <div className="text-[#10243a] dark:text-[#d9c8a7]">{n.title}</div>
                            <div className="text-[#5a636c] dark:text-[#b5c0cc] mt-0.5">{n.message}</div>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/dashboard/login', true);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-red-500/30 text-red-700 dark:text-red-300 hover:bg-red-500/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{isAr ? 'خروج' : 'Sign Out'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          <PageTransition routeKey={pathname}>{children}</PageTransition>
        </main>
      </div>

      {/* Global Search Modal */}
      <ModalPresence open={searchOpen} onClose={() => setSearchOpen(false)} alignTop>
        <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/20 dark:border-[#d9c8a7]/25 shadow-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-[#10243a]/10 dark:border-[#d9c8a7]/15">
            <Search className="w-4 h-4 text-[#4c8c8a]" />
            <input
              autoFocus
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder={isAr ? 'انتقل إلى قسم أو ابحث...' : 'Jump to section or search inquiries...'}
              className="flex-1 bg-transparent text-sm focus:outline-none"
            />
            <button type="button" onClick={() => setSearchOpen(false)} className="p-1 rounded-lg hover:bg-black/5">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="max-h-72 overflow-y-auto p-2 space-y-1">
            {filteredQuickNav.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.to}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate(item.to);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827] text-start transition-colors"
                >
                  <Icon className="w-4 h-4 text-[#4c8c8a]" />
                  <span>{isAr ? item.labelAr : item.labelEn}</span>
                </button>
              );
            })}
            {searchText.trim().length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate(`/dashboard/inquiries?q=${encodeURIComponent(searchText.trim())}`);
                }}
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-[#4c8c8a] hover:bg-[#f7f4ed] dark:hover:bg-[#0b1827] text-start transition-colors"
              >
                <Search className="w-4 h-4" />
                <span>
                  {isAr ? `البحث في الاستفسارات عن "${searchText}"` : `Search inquiries for "${searchText}"`}
                </span>
              </button>
            )}
          </div>
        </div>
      </ModalPresence>
    </div>
  );
}
