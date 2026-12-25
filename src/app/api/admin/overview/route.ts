import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/server/admin";
import { ok, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    if (auth.reason === "unconfigured") return supabaseUnavailable();
    if (auth.reason === "unauthorized") {
      return fail(401, "UNAUTHORIZED", "Admin session required");
    }
    return fail(403, "FORBIDDEN", "Active admin profile required");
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

    return ok({
      newInquiries: inquiries.count ?? 0,
      pendingAppointments: appointments.count ?? 0,
      pendingReviews: reviews.count ?? 0,
    });
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
