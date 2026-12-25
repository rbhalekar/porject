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

  const { searchParams } = new URL(request.url);
  const from = searchParams.get("from");
  const to = searchParams.get("to");

  try {
    const supabase = await createClient();
    let query = supabase
      .from("appointments")
      .select(
        "id, full_name, email, status, starts_at, ends_at, timezone, created_at",
        { count: "exact" },
      )
      .order("starts_at", { ascending: true })
      .limit(100);

    if (from) query = query.gte("starts_at", from);
    if (to) query = query.lte("starts_at", to);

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
