import { createClient } from "@/lib/supabase/server";
import { requireAdminSession } from "@/server/admin";
import { okList, fail, supabaseUnavailable } from "@/lib/api/response";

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
    const { data, error, count } = await supabase
      .from("projects")
      .select(
        "id, slug, title, is_published, is_featured, sort_order, updated_at",
        { count: "exact" },
      )
      .order("sort_order", { ascending: true });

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
