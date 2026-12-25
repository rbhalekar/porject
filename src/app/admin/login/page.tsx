import type { Metadata } from "next";
import { Suspense } from "react";
import { Logo } from "@/components/brand/logo";
import { AdminLoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export const instant = false;

export default function AdminLoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-surface px-4">
      <div className="w-full max-w-md space-y-8 rounded-lg border border-border bg-white p-8 shadow-sm dark:bg-card">
        <div className="space-y-3 text-center">
          <div className="flex justify-center">
            <Logo href="/" size="md" priority />
          </div>
          <h1 className="font-display text-2xl font-semibold text-navy dark:text-foreground">
            Admin sign in
          </h1>

          <p className="text-sm text-slate">
            Staff only. Requires Supabase Auth and an active `admin_profiles` row.
          </p>
        </div>
        <Suspense fallback={<p className="text-sm text-slate">Loading…</p>}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}
