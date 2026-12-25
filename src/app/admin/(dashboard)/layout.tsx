import Link from "next/link";
import { Logo } from "@/components/brand/logo";
import { LogoutButton } from "@/components/admin/logout-button";

export const instant = false;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-surface">
      <header className="border-b border-border bg-white dark:bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <Logo href="/admin" size="sm" />
            <span className="rounded bg-navy/5 px-2 py-0.5 text-xs font-semibold tracking-wide text-navy uppercase dark:text-foreground">
              Admin
            </span>
          </div>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/admin" className="text-slate hover:text-navy dark:hover:text-foreground">
              Overview
            </Link>
            <Link href="/" className="text-slate hover:text-navy dark:hover:text-foreground">
              View site
            </Link>
            <LogoutButton />
          </nav>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">{children}</div>
    </div>
  );
}
