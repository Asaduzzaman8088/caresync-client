"use client";

import { AuthGuard } from "@/components/auth/auth-guard";
import { ProfileSettings } from "@/components/shared/profile-settings";

export default function ProfilePage() {
  return (
    <AuthGuard>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">Account</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-navy-900">Profile settings</h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
            Update your personal details, profile photo, and password. Profile photos are uploaded
            securely through the CareSync server.
          </p>
        </div>
        <ProfileSettings />
      </div>
    </AuthGuard>
  );
}
