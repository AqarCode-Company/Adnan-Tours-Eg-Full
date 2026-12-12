'use client';

import { useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useDashboardAuth } from '@/lib/auth-context';

export default function CmsContentPage() {
  const { user } = useDashboardAuth();
  const [slug, setSlug] = useState<'about' | 'contact'>('about');
  const [titleEn, setTitleEn] = useState('About Adnan Tours');
  const [titleAr, setTitleAr] = useState('عن عدنان تورز');
  const [bodyAr, setBodyAr] = useState('');
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const editor = useEditor({
    extensions: [StarterKit],
    content: '<p>Adnan Tours is based in Sarayat El Maadi, Cairo.</p>',
    immediatelyRender: false,
  });

  const handleSave = async () => {
    if (!user) return;
    setSavedMsg(null);
    const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5080/api/v1';
    const res = await fetch(`${baseUrl}/admin/content/${slug}`, {
      method: 'PUT',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'AdnanToursWeb' },
      body: JSON.stringify({
        slug,
        titleEn,
        titleAr,
        bodyEn: editor?.getHTML() ?? '',
        bodyAr,
        sectionsJson: '{}',
      }),
    });
    setSavedMsg(res.ok ? 'Content saved.' : 'Save failed — verify permissions and session.');
  };

  return (
    <DashboardShell>
      <div className="max-w-4xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold">Content Management (Arabic & English)</h1>
          <select
            value={slug}
            onChange={(e) => setSlug(e.target.value as 'about' | 'contact')}
            className="rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-white dark:bg-[#10243A] px-3 py-2 text-sm"
          >
            <option value="about">About Page</option>
            <option value="contact">Contact Page</option>
          </select>
        </div>

        <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium mb-1">English Title</label>
              <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Arabic Title (العنوان بالعربية)</label>
              <input dir="rtl" value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">English Rich Content</label>
            <div className="rounded-lg border border-[#10243A]/15 dark:border-white/15 p-3 min-h-[160px]">
              <EditorContent editor={editor} />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Arabic Content (المحتوى العربي)</label>
            <textarea
              dir="rtl"
              rows={5}
              value={bodyAr}
              onChange={(e) => setBodyAr(e.target.value)}
              className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 p-3 text-sm"
            />
          </div>

          <div className="flex items-center justify-between">
            {savedMsg && <p className="text-xs text-[#4C8C8A]">{savedMsg}</p>}
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-2 text-sm font-semibold text-white dark:text-[#10243A]"
            >
              Save Content
            </button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
