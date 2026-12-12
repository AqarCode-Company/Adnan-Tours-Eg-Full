'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

interface ToastEntry {
  id: string;
  message: string;
  tone: 'info' | 'success' | 'error';
}

const ToastContext = createContext<{
  pushToast: (message: string, tone?: ToastEntry['tone']) => void;
} | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const pushToast = useCallback((message: string, tone: ToastEntry['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div aria-live="polite" className="fixed bottom-5 end-5 z-50 space-y-2 max-w-sm">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`rounded-lg border px-4 py-3 text-xs font-medium shadow-lg ${
              toast.tone === 'error'
                ? 'border-red-500/30 bg-red-50 dark:bg-red-950/90 text-red-700 dark:text-red-200'
                : toast.tone === 'success'
                  ? 'border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/90 text-emerald-700 dark:text-emerald-200'
                  : 'border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] text-[#10243A] dark:text-[#F7F4ED]'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useDashboardToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useDashboardToast must be used within ToastProvider');
  return ctx;
}
