'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useDashboardAuth } from '@/lib/auth-context';

export default function MediaLibraryPage() {
  const { api, user } = useDashboardAuth();
  const [status, setStatus] = useState<string | null>(null);

  const { data, refetch } = useQuery({
    queryKey: ['admin-media'],
    queryFn: () => api.getAdminMedia(),
    enabled: Boolean(user),
  });

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setStatus('Uploading...');
    const form = new FormData();
    form.append('file', file);
    form.append('category', 'catalog');
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5080/api/v1';
    const res = await fetch(`${baseUrl}/admin/media/upload`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'AdnanToursWeb' },
      body: form,
    });
    if (res.ok) {
      setStatus('Uploaded & signature verified.');
      await refetch();
    } else {
      setStatus('Upload rejected: verify file type (JPEG/PNG/WebP/PDF) and size <= 10 MB.');
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Media Library</h1>
          <label className="cursor-pointer rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-4 py-2 text-xs font-semibold text-white dark:text-[#10243A]">
            Upload Asset
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,application/pdf"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />
          </label>
        </div>

        {status && <p className="text-xs text-[#4C8C8A]">{status}</p>}

        {!data?.items.length ? (
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-10 text-center text-sm text-[#5A636C]">
            No media assets uploaded yet.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.items.map((item) => (
              <div key={item.id} className="rounded-xl border border-[#10243A]/10 bg-white dark:bg-[#10243A] p-3 space-y-2">
                <p className="text-xs font-medium truncate">{item.fileName}</p>
                <p className="text-[11px] text-[#5A636C] tabular-nums">{Math.round(item.sizeBytes / 1024)} KB</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
