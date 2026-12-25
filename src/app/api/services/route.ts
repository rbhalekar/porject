import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { okList, supabaseUnavailable, fail } from "@/lib/api/response";

export async function GET() {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error, count } = await supabase
      .from("services")
      .select(
        "id, slug, title, summary, description, icon_key, is_featured, sort_order",
        { count: "exact" },
      )
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error) {
      return fail(500, "INTERNAL", error.message);
    }

    return okList(data ?? [], {
      page: 1,
      pageSize: data?.length ?? 0,
      total: count ?? data?.length ?? 0,
    });
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
