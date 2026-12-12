'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdnanToursApiClient } from '@adnan-tours/api-client';
import type { AuthUserDto, LoginResponse, PermissionCode } from '@adnan-tours/shared-types';

interface AuthContextValue {
  user: AuthUserDto | null;
  loading: boolean;
  api: AdnanToursApiClient;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  hasPermission: (permission: PermissionCode) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function DashboardAuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const accessTokenRef = useRef<string | null>(null);
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [loading, setLoading] = useState(true);

  const handleTokenRefreshed = useCallback((res: LoginResponse | null) => {
    if (!res) {
      accessTokenRef.current = null;
      setUser(null);
    } else {
      accessTokenRef.current = res.accessToken;
      setUser(res.user);
    }
  }, []);

  const api = useMemo(
    () =>
      new AdnanToursApiClient({
        baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5080/api/v1',
        getAccessToken: () => accessTokenRef.current,
        onTokenRefreshed: handleTokenRefreshed,
      }),
    [handleTokenRefreshed],
  );

  useEffect(() => {
    const controller = new AbortController();

    const refreshSession = async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:5080/api/v1'}/auth/refresh`,
          {
            method: 'POST',
            credentials: 'include',
            headers: { 'X-Requested-With': 'AdnanToursWeb' },
            signal: controller.signal,
          },
        );
        if (res.ok) {
          const data = (await res.json()) as LoginResponse;
          handleTokenRefreshed(data);
        }
      } catch (error) {
        if (!(error instanceof DOMException && error.name === 'AbortError')) {
          // User remains unauthenticated until login.
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    void refreshSession();
    return () => controller.abort();
  }, [handleTokenRefreshed]);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await api.login(email, password);
      handleTokenRefreshed(response);
      router.push('/dashboard');
    },
    [api, handleTokenRefreshed, router],
  );

  const logout = useCallback(async () => {
    try {
      await api.logout();
    } finally {
      handleTokenRefreshed(null);
      router.push('/dashboard/login');
    }
  }, [api, handleTokenRefreshed, router]);

  const hasPermission = useCallback(
    (permission: PermissionCode) => {
      if (!user) return false;
      return user.roles.includes('Super Admin') || user.permissions.includes(permission);
    },
    [user],
  );

  return (
    <AuthContext.Provider value={{ user, loading, api, login, logout, hasPermission }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useDashboardAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useDashboardAuth must be used inside DashboardAuthProvider');
  return ctx;
}
