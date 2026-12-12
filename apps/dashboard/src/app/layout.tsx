'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import { DashboardAuthProvider } from '@/lib/auth-context';
import { ToastProvider } from '@/components/ui/ToastProvider';
import './globals.css';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
      }),
  );

  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
      <body className="min-h-screen bg-[#F7F4ED] text-[#252B31] dark:bg-[#0B1827] dark:text-[#F7F4ED] antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('adnan_theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();`,
          }}
        />
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <DashboardAuthProvider>{children}</DashboardAuthProvider>
          </ToastProvider>
        </QueryClientProvider>
      </body>
    </html>
  );
}
