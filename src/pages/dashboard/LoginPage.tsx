import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Globe, Lock, ShieldCheck } from 'lucide-react';
import { useApp } from '../../lib/app-context';
import { AppLink, navigate } from '../../lib/router';
import { BrandWordmark, ThemeToggleSwitch } from '../../components/InquiryWidgets';
import { EASE_LUXURY, SPRING_SNAPPY } from '../../components/MotionPrimitives';

export function LoginPage() {
  const { locale, toggleLocale, login, bootstrapAdmin, user } = useApp();
  const isAr = locale === 'ar';

  const [checking, setChecking] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/dashboard', true);
      return;
    }
    fetch('/api/v1/auth/bootstrap-status')
      .then((r) => r.json())
      .then((d) => setNeedsSetup(Boolean(d?.needsSetup)))
      .catch(() => {})
      .finally(() => setChecking(false));
  }, [user]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const res = needsSetup
      ? await bootstrapAdmin(fullName, email, password)
      : await login(email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || (isAr ? 'تعذر تسجيل الدخول.' : 'Authentication failed.'));
      return;
    }
    navigate('/dashboard', true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ed] dark:bg-[#0b1827] text-[#252b31] dark:text-[#f7f4ed]">
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <AppLink to="/">
          <BrandWordmark />
        </AppLink>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#10243a]/15 dark:border-[#d9c8a7]/25 bg-white dark:bg-[#10243a] hover:border-[#4c8c8a] transition-colors"
          >
            <Globe className="w-3.5 h-3.5 text-[#4c8c8a]" />
            <span>{isAr ? 'English' : 'العربية'}</span>
          </button>
          <ThemeToggleSwitch />
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: EASE_LUXURY }}
          className="w-full max-w-md rounded-2xl bg-white dark:bg-[#10243a] border border-[#10243a]/12 dark:border-[#d9c8a7]/20 shadow-xl p-7 sm:p-8 space-y-6"
        >
          <div className="flex items-start gap-3.5">
            <motion.div
              whileHover={{ rotate: -4, scale: 1.05 }}
              transition={SPRING_SNAPPY}
              className="w-11 h-11 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#d9c8a7] dark:text-[#10243a] flex items-center justify-center shrink-0 shadow-sm"
            >
              {needsSetup ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
            </motion.div>
            <div>
              <h1 className="font-display text-2xl font-bold text-[#10243a] dark:text-[#f7f4ed]">
                {checking
                  ? isAr
                    ? 'جاري التحقق...'
                    : 'Checking Access...'
                  : needsSetup
                    ? isAr
                      ? 'إعداد حساب المدير العام الأول'
                      : 'Claim Initial Super Admin'
                    : isAr
                      ? 'تسجيل دخول فريق الإدارة'
                      : 'Staff Portal Sign In'}
              </h1>
              <p className="text-xs text-[#5a636c] dark:text-[#b5c0cc] mt-1 leading-relaxed">
                {needsSetup
                  ? isAr
                    ? 'لا توجد حسابات إدارية مسجلة بعد. أنشئ حساب المدير العام الأول للبدء بإدارة الفنادق والرحلات والطلبات.'
                    : 'No staff accounts exist yet. Create your first Super Admin account to manage catalog, inquiries, and bookings.'
                  : isAr
                    ? 'سجل الدخول بالبريد الإلكتروني وكلمة المرور للوصول إلى لوحة عمليات عدنان تورز.'
                    : 'Sign in with your staff email and password to manage Adnan Tours operations.'}
              </p>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-red-500/40 bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-200 px-3.5 py-2.5 text-xs"
            >
              {error}
            </motion.div>
          )}

          {!checking && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {needsSetup && (
                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {isAr ? 'الاسم الكامل للمدير *' : 'Administrator Full Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={isAr ? 'مثال: عدنان أحمد' : 'e.g. Adnan Ahmed'}
                    className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:outline-none focus:border-[#4c8c8a] transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {isAr ? 'البريد الإلكتروني *' : 'Staff Email *'}
                </label>
                <input
                  type="email"
                  dir="ltr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@adnan-tours.com"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:outline-none focus:border-[#4c8c8a] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1.5">
                  {isAr ? 'كلمة المرور *' : 'Password *'}
                </label>
                <input
                  type="password"
                  dir="ltr"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={isAr ? '8 أحرف على الأقل' : 'Minimum 8 characters'}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm bg-[#f7f4ed] dark:bg-[#0b1827] border border-[#10243a]/15 dark:border-[#d9c8a7]/20 focus:outline-none focus:border-[#4c8c8a] transition-colors"
                />
              </div>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
                transition={SPRING_SNAPPY}
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#10243a] dark:bg-[#d9c8a7] text-[#f7f4ed] dark:text-[#10243a] text-sm font-bold hover:opacity-95 disabled:opacity-60 shadow-sm"
              >
                {submitting
                  ? isAr
                    ? 'جاري المعالجة...'
                    : 'Signing in...'
                  : needsSetup
                    ? isAr
                      ? 'إنشاء الحساب والدخول للوحة'
                      : 'Create Super Admin & Enter'
                    : isAr
                      ? 'تسجيل الدخول'
                      : 'Sign In'}
              </motion.button>
            </form>
          )}

          <div className="pt-3 border-t border-[#10243a]/10 dark:border-[#d9c8a7]/15 flex items-center justify-between text-xs">
            <AppLink to="/" className="inline-flex items-center gap-1.5 text-[#4c8c8a] font-semibold hover:underline">
              <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              <span>{isAr ? 'العودة إلى الموقع العام' : 'Back to Public Website'}</span>
            </AppLink>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
