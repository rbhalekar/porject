import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv, isEcommerceEnabled } from "@/lib/env";
import { okList, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET() {
  if (!isEcommerceEnabled()) {
    return okList([], { page: 1, pageSize: 0, total: 0 });
  }
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error, count } = await supabase
      .from("products")
      .select("id, slug, name, summary, price, currency", { count: "exact" })
      .eq("is_published", true)
      .order("name", { ascending: true });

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
