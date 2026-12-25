import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { ok, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();
  const { slug } = await context.params;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("services")
      .select(
        "id, slug, title, summary, description, icon_key, is_featured, sort_order",
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) return fail(500, "INTERNAL", error.message);
    if (!data) return fail(404, "NOT_FOUND", "Service not found");
    return ok(data);
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
