import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/server/admin";
import { okList, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET(request: Request) {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    if (auth.reason === "unconfigured") return supabaseUnavailable();
    if (auth.reason === "unauthorized") {
      return fail(401, "UNAUTHORIZED", "Admin session required");
    }
    return fail(403, "FORBIDDEN", "Active admin profile required");
  }

  const status = new URL(request.url).searchParams.get("status");

  try {
    const supabase = await createClient();
    let query = supabase
      .from("inquiries")
      .select(
        "id, full_name, email, company, status, source, created_at, service_id",
        { count: "exact" },
      )
      .order("created_at", { ascending: false })
      .limit(50);

    if (status) query = query.eq("status", status);

    const { data, error, count } = await query;
    if (error) return fail(500, "INTERNAL", error.message);

    return okList(data ?? [], {
      page: 1,
      pageSize: data?.length ?? 0,
      total: count ?? data?.length ?? 0,
    });
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
