'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginFormValues } from '@adnan-tours/shared-schemas';
import { ApiClientError } from '@adnan-tours/api-client';
import { useDashboardAuth } from '@/lib/auth-context';

export default function DashboardLoginPage() {
  const { login } = useDashboardAuth();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    setError(null);
    try {
      await login(values.email, values.password);
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.problem.detail ?? err.problem.title
          : 'Unable to sign in. Verify your credentials and API connection.',
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#F7F4ED] dark:bg-[#0B1827]">
      <div className="w-full max-w-md rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-8 space-y-6">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold text-[#10243A] dark:text-[#F7F4ED]">Adnan Tours Operations</h1>
          <p className="text-sm text-[#5A636C] dark:text-[#B5C0CC]">
            Sign in with your assigned staff email and password.
          </p>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1.5">Email Address</label>
            <input
              type="email"
              autoComplete="email"
              {...register('email')}
              className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-medium mb-1.5">Password</label>
            <input
              type="password"
              autoComplete="current-password"
              {...register('password')}
              className="w-full rounded-lg border border-[#10243A]/15 dark:border-white/15 bg-transparent px-3.5 py-2.5 text-sm"
            />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-[#10243A] dark:bg-[#D9C8A7] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#10243A] hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
