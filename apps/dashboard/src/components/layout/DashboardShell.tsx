'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Building2,
  CalendarCheck,
  Car,
  Compass,
  FileText,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Plane,
  Settings,
  Tag,
  Users,
  Shield,
  X,
} from 'lucide-react';
import type { PermissionCode } from '@adnan-tours/shared-types';
import { useDashboardAuth } from '@/lib/auth-context';
import { ThemeToggleSwitch } from '@/components/ui/ThemeToggleSwitch';
import { NotificationPanel } from '@/components/ui/NotificationPanel';
import { GlobalSearchDialog } from '@/components/ui/GlobalSearchDialog';

interface NavItem {
  href: string;
  labelEn: string;
  labelAr: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: PermissionCode;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', labelEn: 'Overview', labelAr: 'نظرة عامة', icon: LayoutDashboard, permission: 'inquiries.read' },
  { href: '/dashboard/inquiries', labelEn: 'Inquiries', labelAr: 'الاستفسارات', icon: Inbox, permission: 'inquiries.read' },
  { href: '/dashboard/bookings', labelEn: 'Bookings', labelAr: 'الحجوزات', icon: CalendarCheck, permission: 'bookings.read' },
  { href: '/dashboard/customers', labelEn: 'Customers', labelAr: 'العملاء', icon: Users, permission: 'customers.read' },
  { href: '/dashboard/hotels', labelEn: 'Hotels', labelAr: 'الفنادق', icon: Building2, permission: 'hotels.update' },
  { href: '/dashboard/trips', labelEn: 'Trips & Tours', labelAr: 'الرحلات', icon: Compass, permission: 'trips.update' },
  { href: '/dashboard/cars', labelEn: 'Car Rental', labelAr: 'السيارات', icon: Car, permission: 'cars.manage' },
  { href: '/dashboard/flights', labelEn: 'Flight Requests', labelAr: 'طلبات الطيران', icon: Plane, permission: 'inquiries.read' },
  { href: '/dashboard/offers', labelEn: 'Offers', labelAr: 'العروض', icon: Tag, permission: 'offers.manage' },
  { href: '/dashboard/cms', labelEn: 'CMS Content', labelAr: 'إدارة المحتوى', icon: FileText, permission: 'content.manage' },
  { href: '/dashboard/media', labelEn: 'Media Library', labelAr: 'مكتبة الوسائط', icon: ImageIcon, permission: 'media.manage' },
  { href: '/dashboard/reports', labelEn: 'Reports', labelAr: 'التقارير', icon: BarChart3, permission: 'reports.read' },
  { href: '/dashboard/users', labelEn: 'Users & Roles', labelAr: 'المستخدمون', icon: Shield, permission: 'users.manage' },
  { href: '/dashboard/settings', labelEn: 'Settings', labelAr: 'الإعدادات', icon: Settings, permission: 'settings.manage' },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout, hasPermission } = useDashboardAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [lang, setLang] = useState<'ar' | 'en'>('en');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/dashboard/login');
    }
  }, [loading, user, router]);

  const toggleLanguage = () => {
    const next = lang === 'en' ? 'ar' : 'en';
    setLang(next);
    document.documentElement.dir = next === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = next;
  };

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-[#10243A]/10 dark:bg-white/10" />
      </div>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) => !item.permission || hasPermission(item.permission));

  return (
    <div className="min-h-screen flex bg-[#F7F4ED] dark:bg-[#0B1827]">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 start-0 z-40 w-64 border-e border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] transition-transform lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between px-5 border-b border-[#10243A]/10 dark:border-white/10">
          <span className="font-bold text-[#10243A] dark:text-[#F7F4ED] whitespace-nowrap">
            {lang === 'ar' ? 'عدنان تورز — الإدارة' : 'Adnan Tours Admin'}
          </span>
          <button type="button" onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5">
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100vh-4rem)]">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-[#10243A] text-white dark:bg-[#D9C8A7] dark:text-[#10243A]'
                    : 'text-[#252B31]/80 dark:text-[#F7F4ED]/80 hover:bg-[#10243A]/5 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{lang === 'ar' ? item.labelAr : item.labelEn}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#10243A]/10 dark:border-white/10 bg-white/95 dark:bg-[#10243A]/95 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-[#10243A]/5"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-[#5A636C] dark:text-[#B5C0CC] truncate">
              {pathname}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <GlobalSearchDialog />
            <NotificationPanel />
            <button
              type="button"
              onClick={toggleLanguage}
              className="rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium whitespace-nowrap"
            >
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
            <ThemeToggleSwitch label={lang === 'ar' ? 'تبديل الوضع الداكن' : 'Toggle dark mode'} />
            <div className="hidden sm:block text-end px-2">
              <p className="text-xs font-semibold truncate max-w-[140px]">{user.fullName}</p>
              <p className="text-[11px] text-[#5A636C] dark:text-[#B5C0CC]">{user.roles[0] ?? 'Staff'}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#10243A]/15 dark:border-white/15 px-3 py-1.5 text-xs font-medium hover:bg-red-500/10 hover:text-red-600 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>{lang === 'ar' ? 'خروج' : 'Sign Out'}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
