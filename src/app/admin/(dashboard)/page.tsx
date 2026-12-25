import type { Metadata } from "next";
import Link from "next/link";
import { hasSupabasePublicEnv } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin overview",
  robots: { index: false, follow: false },
};

export const instant = false;

async function loadMetrics() {
  if (!hasSupabasePublicEnv()) {
    return {
      configured: false as const,
      newInquiries: 0,
      pendingAppointments: 0,
      pendingReviews: 0,
    };
  }

  try {
    const supabase = await createClient();
    const [inquiries, appointments, reviews] = await Promise.all([
      supabase
        .from("inquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", "new"),
      supabase
        .from("appointments")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),
    ]);

    return {
      configured: true as const,
      newInquiries: inquiries.count ?? 0,
      pendingAppointments: appointments.count ?? 0,
      pendingReviews: reviews.count ?? 0,
    };
  } catch {
    return {
      configured: false as const,
      newInquiries: 0,
      pendingAppointments: 0,
      pendingReviews: 0,
    };
  }
}

export default async function AdminOverviewPage() {
  const metrics = await loadMetrics();

  const cards = [
    { label: "New inquiries", value: metrics.newInquiries, href: "/api/admin/inquiries" },
    {
      label: "Pending appointments",
      value: metrics.pendingAppointments,
      href: "/api/admin/appointments",
    },
    { label: "Pending reviews", value: metrics.pendingReviews, href: "/api/admin/reviews" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-navy dark:text-foreground">
          Overview
        </h1>
        <p className="mt-2 text-sm text-slate">
          {metrics.configured
            ? "Live counts from Supabase."
            : "Supabase env missing or unreachable — showing zero placeholders. No fake production metrics."}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-lg border border-border bg-white p-5 dark:bg-card"
          >
            <p className="text-xs font-semibold tracking-wide text-slate uppercase">
              {card.label}
            </p>
            <p className="mt-3 font-display text-4xl font-semibold text-navy dark:text-foreground">
              {card.value}
            </p>
            <a href={card.href} className="mt-3 inline-block text-xs text-accent hover:underline">
              API stub →
            </a>
          </div>
        ))}
      </div>

      <div className="rounded-lg border border-dashed border-border bg-white/70 p-5 text-sm text-slate dark:bg-card">
        <p className="font-medium text-navy dark:text-foreground">Next admin modules</p>
        <p className="mt-2">
          CRUD UIs for projects, inquiries, appointments, and reviews will land in later phases.
          Auth gate + overview API stubs are ready.{" "}
          <Link href="/admin/login" className="text-accent hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}
