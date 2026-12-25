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
      .from("projects")
      .select(
        "id, slug, title, client_name, summary, body, cover_image_url, is_featured, completed_on, seo_title, seo_description, project_categories(slug, name), project_images(id, storage_path, alt_text, sort_order)",
      )
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    if (error) return fail(500, "INTERNAL", error.message);
    if (!data) return fail(404, "NOT_FOUND", "Project not found");
    return ok(data);
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
