'use client';

import { PERMISSIONS, RoleName } from '@adnan-tours/shared-types';
import { DashboardShell } from '@/components/layout/DashboardShell';

export default function UsersRolesAdminPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <h1 className="text-2xl font-bold">Users, Roles & Permissions</h1>
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-3">
            <h2 className="font-semibold">Defined RBAC Roles</h2>
            <ul className="space-y-1.5 text-sm text-[#5A636C] dark:text-[#B5C0CC]">
              {Object.values(RoleName).map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-[#10243A]/10 dark:border-white/10 bg-white dark:bg-[#10243A] p-6 space-y-3">
            <h2 className="font-semibold">Granular Backend Permissions</h2>
            <div className="grid grid-cols-2 gap-1.5 text-xs font-mono text-[#5A636C] dark:text-[#B5C0CC]">
              {PERMISSIONS.map((p) => (
                <span key={p}>{p}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
