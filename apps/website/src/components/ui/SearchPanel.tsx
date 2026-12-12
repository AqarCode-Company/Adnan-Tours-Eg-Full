'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Building2, Compass, Car, Plane } from 'lucide-react';

type ServiceTab = 'hotels' | 'trips' | 'cars' | 'flights';

interface SearchPanelProps {
  locale: string;
  defaultService?: ServiceTab;
}

export function SearchPanel({ locale, defaultService = 'hotels' }: SearchPanelProps) {
  const router = useRouter();
  const isRtl = locale === 'ar';
  const [service, setService] = useState<ServiceTab>(defaultService);
  const [query, setQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [guests, setGuests] = useState(2);

  const tabs: Array<{ id: ServiceTab; labelEn: string; labelAr: string; icon: typeof Building2 }> = [
    { id: 'hotels', labelEn: 'Hotels', labelAr: 'فنادق', icon: Building2 },
    { id: 'trips', labelEn: 'Trips', labelAr: 'رحلات', icon: Compass },
    { id: 'cars', labelEn: 'Cars', labelAr: 'سيارات', icon: Car },
    { id: 'flights', labelEn: 'Flights', labelAr: 'طيران', icon: Plane },
  ];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (startDate) params.set('from', startDate);
    if (guests > 0) params.set('guests', String(guests));
    const qs = params.toString();
    router.push(`/${locale}/${service}${qs ? `?${qs}` : ''}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-[#10243A]/12 dark:border-[#D9C8A7]/20 bg-white/95 dark:bg-[#10243A]/95 p-4 sm:p-5 shadow-lg backdrop-blur-md space-y-4"
    >
      <div className="flex flex-wrap gap-1.5 border-b border-[#10243A]/10 dark:border-white/10 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = service === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setService(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#10243A] text-white dark:bg-[#D9C8A7] dark:text-[#10243A]'
                  : 'text-[#5A636C] dark:text-[#B5C0CC] hover:bg-[#10243A]/5 dark:hover:bg-white/5'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isRtl ? tab.labelAr : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        <div className="sm:col-span-2">
          <label className="block text-[11px] font-medium text-[#5A636C] dark:text-[#B5C0CC] mb-1">
            {isRtl ? 'الوجهة أو البحث' : 'Destination or keyword'}
          </label>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              service === 'flights'
                ? isRtl ? 'مطار المغادرة أو الوصول' : 'Origin or destination airport'
                : isRtl ? 'القاهرة، البحر الأحمر، الأقصر...' : 'Cairo, Red Sea, Luxor...'
            }
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-[#F7F4ED] dark:bg-[#0B1827] px-3 py-2 text-sm text-[#10243A] dark:text-[#F7F4ED]"
          />
        </div>

        <div>
          <label className="block text-[11px] font-medium text-[#5A636C] dark:text-[#B5C0CC] mb-1">
            {isRtl ? 'التاريخ المبدئي' : 'Preferred date'}
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-[#F7F4ED] dark:bg-[#0B1827] px-3 py-2 text-sm text-[#10243A] dark:text-[#F7F4ED]"
          />
        </div>

        <div className="flex items-end gap-2">
          <div className="w-20 shrink-0">
            <label className="block text-[11px] font-medium text-[#5A636C] dark:text-[#B5C0CC] mb-1">
              {isRtl ? 'الأفراد' : 'Guests'}
            </label>
            <input
              type="number"
              min={1}
              max={30}
              value={guests}
              onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
              className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-[#F7F4ED] dark:bg-[#0B1827] px-2.5 py-2 text-sm tabular-nums text-[#10243A] dark:text-[#F7F4ED]"
            />
          </div>

          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#4C8C8A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#3f7a78] transition-colors h-[38px]"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
            <span>{isRtl ? 'بحث' : 'Search'}</span>
          </button>
        </div>
      </div>
    </form>
  );
}
