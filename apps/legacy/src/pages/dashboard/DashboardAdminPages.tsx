import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Copy, Trash2, Upload } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import type { DestinationItem, FaqItem, PageContentItem } from '../../lib/types';
import {
  InteractiveCard,
  MotionTabPill,
  RevealSection,
  StaggerGrid,
  StaggerItem,
} from '../../components/MotionPrimitives';
import { SelectField } from '../../components/FormControls';

export function AdminCmsPage() {
  const { locale, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [pages, setPages] = useState<PageContentItem[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('about');
  const [titleEn, setTitleEn] = useState('');
  const [titleAr, setTitleAr] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyAr, setBodyAr] = useState('');

  const [destinations, setDestinations] = useState<DestinationItem[]>([]);
  const [destEn, setDestEn] = useState('');
  const [destAr, setDestAr] = useState('');

  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [qEn, setQEn] = useState('');
  const [qAr, setQAr] = useState('');
  const [aEn, setAEn] = useState('');
  const [aAr, setAAr] = useState('');

  const loadAll = useCallback(() => {
    apiFetch<PageContentItem[]>('/admin/content')
      .then((list) => {
        setPages(list);
        const match = list.find((p) => p.slug === selectedSlug) ?? list[0];
        if (match) {
          setSelectedSlug(match.slug);
          setTitleEn(match.titleEn);
          setTitleAr(match.titleAr);
          setBodyEn(match.bodyEn);
          setBodyAr(match.bodyAr);
        }
      })
      .catch(() => {});

    apiFetch<DestinationItem[]>('/admin/catalog/destinations').then(setDestinations).catch(() => {});
    fetch('/api/v1/public/faqs').then((r) => r.json()).then(setFaqs).catch(() => {});
  }, [apiFetch, selectedSlug]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  function selectPage(slug: string) {
    setSelectedSlug(slug);
    const found = pages.find((p) => p.slug === slug);
    if (found) {
      setTitleEn(found.titleEn);
      setTitleAr(found.titleAr);
      setBodyEn(found.bodyEn);
      setBodyAr(found.bodyAr);
    }
  }

  async function savePage(e: React.FormEvent) {
    e.preventDefault();
    await apiFetch(`/admin/content/${selectedSlug}`, {
      method: 'PUT',
      body: JSON.stringify({ titleEn, titleAr, bodyEn, bodyAr }),
    });
    pushToast('success', isAr ? 'تم حفظ محتوى الصفحة' : 'CMS page saved');
    loadAll();
  }

  async function addDestination(e: React.FormEvent) {
    e.preventDefault();
    if (!destEn.trim() || !destAr.trim()) return;
    await apiFetch('/admin/catalog/destinations', {
      method: 'POST',
      body: JSON.stringify({ nameEn: destEn, nameAr: destAr, status: 'Published', isFeatured: true }),
    });
    setDestEn('');
    setDestAr('');
    loadAll();
  }

  async function addFaq(e: React.FormEvent) {
    e.preventDefault();
    if (!qEn.trim() || !qAr.trim()) return;
    await apiFetch('/admin/catalog/faqs', {
      method: 'POST',
      body: JSON.stringify({ questionEn: qEn, questionAr: qAr, answerEn: aEn, answerAr: aAr }),
    });
    setQEn('');
    setQAr('');
    setAEn('');
    setAAr('');
    loadAll();
  }

  return (
    <div className="space-y-8">
      <RevealSection>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إدارة الصفحات والوجهات والأسئلة' : 'CMS, Destinations & FAQs'}
        </h1>
      </RevealSection>

      {/* Static Pages Editor */}
      <form onSubmit={savePage} className="adnan-card p-5 sm:p-6 space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="font-bold text-sm">{isAr ? 'تحرير الصفحات التعريفية' : 'CMS Pages'}</div>
          <div className="flex gap-1.5 p-1 rounded-2xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/10 dark:border-[#d9c8a7]/15">
            {['about', 'privacy', 'terms'].map((s) => {
              const active = selectedSlug === s;
              return (
                <button
                  key={s}
                  type="button"
                  onClick={() => selectPage(s)}
                  className={`relative z-0 px-3.5 py-1.5 rounded-xl font-bold uppercase transition-colors ${
                    active ? 'text-[#f7f4ed] dark:text-[#10243a]' : 'text-[#5a636c] dark:text-[#b5c0cc]'
                  }`}
                >
                  {active && <MotionTabPill layoutId="cms-page-tab" />}
                  {s}
                </button>
              );
            })}
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} placeholder="Title (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} placeholder="العنوان (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <textarea rows={4} value={bodyEn} onChange={(e) => setBodyEn(e.target.value)} placeholder="Body (EN)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <textarea rows={4} value={bodyAr} onChange={(e) => setBodyAr(e.target.value)} placeholder="المحتوى (AR)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
          {isAr ? 'حفظ التغييرات' : 'Save Page'}
        </button>
      </form>

      {/* Destinations + FAQs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="adnan-card p-5 sm:p-6 space-y-4 text-xs">
          <div className="font-bold text-sm">{isAr ? 'الوجهات السياحية' : 'Destinations'}</div>
          <form onSubmit={addDestination} className="flex gap-2">
            <input required value={destEn} onChange={(e) => setDestEn(e.target.value)} placeholder="Destination (EN)" className="flex-1 px-3 py-2 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <input required value={destAr} onChange={(e) => setDestAr(e.target.value)} placeholder="الوجهة (AR)" className="flex-1 px-3 py-2 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#4c8c8a] text-white font-bold">
              {isAr ? 'إضافة' : 'Add'}
            </button>
          </form>
          <div className="divide-y divide-[#10243a]/10">
            {destinations.map((d) => (
              <div key={d.id} className="py-2.5 flex items-center justify-between">
                <span>
                  {d.nameEn} / {d.nameAr}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/admin/catalog/destinations/${d.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="text-red-600 hover:underline"
                >
                  {isAr ? 'حذف' : 'Remove'}
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="adnan-card p-5 sm:p-6 space-y-4 text-xs">
          <div className="font-bold text-sm">{isAr ? 'الأسئلة الشائعة' : 'FAQ Items'}</div>
          <form onSubmit={addFaq} className="space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <input required value={qEn} onChange={(e) => setQEn(e.target.value)} placeholder="Question (EN)" className="px-3 py-2 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
              <input required value={qAr} onChange={(e) => setQAr(e.target.value)} placeholder="السؤال (AR)" className="px-3 py-2 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
              <input required value={aEn} onChange={(e) => setAEn(e.target.value)} placeholder="Answer (EN)" className="px-3 py-2 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
              <input required value={aAr} onChange={(e) => setAAr(e.target.value)} placeholder="الإجابة (AR)" className="px-3 py-2 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
            </div>
            <button type="submit" className="px-4 py-2 rounded-xl bg-[#4c8c8a] text-white font-bold">
              {isAr ? 'إضافة سؤال' : 'Add FAQ'}
            </button>
          </form>
          <div className="divide-y divide-[#10243a]/10">
            {faqs.map((f) => (
              <div key={f.id} className="py-2.5 flex items-center justify-between gap-2">
                <span className="truncate">{isAr ? f.questionAr : f.questionEn}</span>
                <button
                  type="button"
                  onClick={async () => {
                    await apiFetch(`/admin/catalog/faqs/${f.id}`, { method: 'DELETE' });
                    loadAll();
                  }}
                  className="text-red-600 hover:underline shrink-0"
                >
                  {isAr ? 'حذف' : 'Delete'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminMediaPage() {
  const { locale, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [items, setItems] = useState<Array<{ id: string; fileName: string; url: string; sizeBytes: number }>>([]);
  const [uploading, setUploading] = useState(false);

  const load = useCallback(() => {
    apiFetch<{ items: typeof items }>('/admin/media')
      .then((res) => setItems(res.items ?? []))
      .catch(() => {});
  }, [apiFetch]);

  useEffect(() => {
    load();
  }, [load]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await apiFetch('/admin/media/upload', {
          method: 'POST',
          body: JSON.stringify({ fileName: file.name, dataBase64: reader.result, category: 'general' }),
        });
        pushToast('success', isAr ? 'تم رفع الصورة بنجاح' : 'Image uploaded securely');
        load();
      } catch (err) {
        pushToast('error', (err as Error).message);
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  }

  return (
    <div className="space-y-5">
      <RevealSection className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
            {isAr ? 'مكتبة الصور والوسائط' : 'Media Library'}
          </h1>
          <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1">
            {isAr ? 'يدعم ملفات JPEG / PNG / WebP حتى 5 ميجابايت مع فحص التوقيع الفعلي للملف.' : 'Verified JPEG / PNG / WebP uploads up to 5 MB.'}
          </p>
        </div>

        <motion.label
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-xs font-bold cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>{uploading ? '...' : isAr ? 'رفع صورة جديدة' : 'Upload Image'}</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} className="hidden" />
        </motion.label>
      </RevealSection>

      {items.length === 0 ? (
        <div className="adnan-card p-10 text-center text-xs text-[#5a636c] dark:text-[#b5c0cc]">
          {isAr ? 'لم يتم رفع صور إضافية بعد. استخدم زر الرفع أعلاه لإضافة صور الفنادق والرحلات.' : 'No uploaded media yet.'}
        </div>
      ) : (
        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((m) => (
            <StaggerItem key={m.id}>
              <InteractiveCard className="adnan-card overflow-hidden p-2">
                <div className="aspect-[4/3] overflow-hidden rounded-xl bg-[#10243a]/5">
                  <img src={m.url} alt={m.fileName} className="w-full h-full object-cover" />
                </div>
                <div className="p-2.5 text-xs space-y-2">
                  <div className="font-semibold truncate">{m.fileName}</div>
                  <div className="flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(m.url);
                        pushToast('info', isAr ? 'تم نسخ رابط الصورة' : 'Image URL copied');
                      }}
                      className="inline-flex items-center gap-1 text-[#4c8c8a] font-bold hover:underline"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isAr ? 'نسخ الرابط' : 'Copy URL'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/admin/media/${m.id}`, { method: 'DELETE' });
                        load();
                      }}
                      className="text-red-600 hover:underline p-1 rounded-lg hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </InteractiveCard>
            </StaggerItem>
          ))}
        </StaggerGrid>
      )}
    </div>
  );
}

export function AdminReportsPage() {
  const { locale, apiFetch } = useApp();
  const isAr = locale === 'ar';
  const [logs, setLogs] = useState<Array<{ id: string; actorEmail: string; action: string; entityType: string; createdAtUtc: string }>>([]);

  useEffect(() => {
    apiFetch<{ items: typeof logs }>('/admin/activity-logs')
      .then((res) => setLogs(res.items ?? []))
      .catch(() => {});
  }, [apiFetch]);

  return (
    <div className="space-y-5">
      <RevealSection>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'سجل التدقيق والعمليات' : 'Reports & Audit Trail'}
        </h1>
      </RevealSection>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 text-[#5a636c]">
              <th className="p-3.5 text-start">{isAr ? 'الموظف' : 'Actor'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الإجراء' : 'Action'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الكيان' : 'Entity'}</th>
              <th className="p-3.5 text-start">{isAr ? 'التوقيت' : 'Timestamp'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-3.5 font-semibold" dir="ltr">
                  {l.actorEmail}
                </td>
                <td className="p-3.5 font-bold text-[#4c8c8a]">{l.action}</td>
                <td className="p-3.5">{l.entityType}</td>
                <td className="p-3.5 tabular-nums">{new Date(l.createdAtUtc).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { locale, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';
  const [users, setUsers] = useState<Array<{ id: string; email: string; fullName: string; role: string; isActive: boolean }>>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('Sales Agent');

  const load = useCallback(() => {
    apiFetch<{ users: typeof users; roles: string[] }>('/admin/users')
      .then((res) => {
        setUsers(res.users ?? []);
        setRoles(res.roles ?? []);
      })
      .catch((err) => pushToast('error', err.message));
  }, [apiFetch, pushToast]);

  useEffect(() => {
    load();
  }, [load]);

  async function createStaff(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/users', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password, role }),
      });
      setFullName('');
      setEmail('');
      setPassword('');
      pushToast('success', isAr ? 'تم إنشاء حساب الموظف' : 'Staff account created');
      load();
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-6">
      <RevealSection>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إدارة الموظفين والصلاحيات' : 'Staff Users & RBAC Roles'}
        </h1>
      </RevealSection>

      <form onSubmit={createStaff} className="adnan-card p-5 sm:p-6 space-y-3.5 text-xs">
        <div className="font-bold text-sm">{isAr ? 'إضافة حساب موظف جديد' : 'Create Staff Account'}</div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={isAr ? 'الاسم الكامل' : 'Full Name'} className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input required type="email" dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <input required type="password" minLength={8} dir="ltr" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (8+ chars)" className="px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          <SelectField
            value={role}
            onChange={setRole}
            triggerClassName="!text-xs"
            options={(roles.length ? roles : ['Admin', 'Manager', 'Sales Agent', 'Content Editor', 'Customer Support']).map(
              (r) => ({ value: r, label: r }),
            )}
          />
        </div>
        <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
          {isAr ? 'إنشاء الحساب' : 'Create User'}
        </button>
      </form>

      <div className="adnan-card overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#10243a]/10 text-[#5a636c]">
              <th className="p-3.5 text-start">{isAr ? 'الاسم' : 'Name'}</th>
              <th className="p-3.5 text-start">{isAr ? 'البريد' : 'Email'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الدور' : 'Role'}</th>
              <th className="p-3.5 text-start">{isAr ? 'الحالة' : 'Status'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#10243a]/10">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5 font-bold">{u.fullName}</td>
                <td className="p-3.5" dir="ltr">
                  {u.email}
                </td>
                <td className="p-3.5 font-semibold text-[#4c8c8a]">{u.role}</td>
                <td className="p-3.5">{u.isActive ? (isAr ? 'نشط' : 'Active') : isAr ? 'معطل' : 'Disabled'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminSettingsPage() {
  const { locale, settings, refreshSettings, apiFetch, pushToast } = useApp();
  const isAr = locale === 'ar';

  const [form, setForm] = useState(settings);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await refreshSettings();
      pushToast('success', isAr ? 'تم تحديث إعدادات الشركة' : 'Business settings updated');
    } catch (err) {
      pushToast('error', (err as Error).message);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <RevealSection>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
          {isAr ? 'إعدادات شركة عدنان تورز' : 'Business Settings'}
        </h1>
      </RevealSection>

      <form onSubmit={save} className="adnan-card p-6 space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold mb-1.5">Business Name (EN)</label>
            <input value={form.businessNameEn} onChange={(e) => setForm({ ...form, businessNameEn: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">اسم الشركة (AR)</label>
            <input value={form.businessNameAr} onChange={(e) => setForm({ ...form, businessNameAr: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">Tagline (EN)</label>
            <input value={form.taglineEn} onChange={(e) => setForm({ ...form, taglineEn: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">الشعار (AR)</label>
            <input value={form.taglineAr} onChange={(e) => setForm({ ...form, taglineAr: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">Phone</label>
            <input dir="ltr" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">WhatsApp Number</label>
            <input dir="ltr" value={form.whatsAppNumber} onChange={(e) => setForm({ ...form, whatsAppNumber: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">Email</label>
            <input dir="ltr" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">Business Hours (EN)</label>
            <input value={form.businessHoursEn} onChange={(e) => setForm({ ...form, businessHoursEn: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">Address (EN)</label>
            <input value={form.addressEn} onChange={(e) => setForm({ ...form, addressEn: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
          <div>
            <label className="block font-semibold mb-1.5">العنوان (AR)</label>
            <input value={form.addressAr} onChange={(e) => setForm({ ...form, addressAr: e.target.value })} className="w-full px-3.5 py-2.5 rounded-xl bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15" />
          </div>
        </div>
        <button type="submit" className="px-6 py-2.5 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] font-bold">
          {isAr ? 'حفظ الإعدادات' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}
