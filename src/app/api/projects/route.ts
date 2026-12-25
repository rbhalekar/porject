import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { okList, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET(request: Request) {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const featured = searchParams.get("featured");
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const pageSize = Math.min(50, Math.max(1, Number(searchParams.get("pageSize") || 20)));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  try {
    const supabase = await createClient();
    let query = supabase
      .from("projects")
      .select(
        "id, slug, title, client_name, summary, cover_image_url, is_featured, completed_on, sort_order, category_id, project_categories(slug, name)",
        { count: "exact" },
      )
      .eq("is_published", true)
      .order("sort_order", { ascending: true })
      .range(from, to);

    if (featured === "true") query = query.eq("is_featured", true);
    if (category) {
      const { data: cat } = await supabase
        .from("project_categories")
        .select("id")
        .eq("slug", category)
        .maybeSingle();
      if (cat) query = query.eq("category_id", cat.id);
      else {
        return okList([], { page, pageSize, total: 0 });
      }
    }

    const { data, error, count } = await query;
    if (error) return fail(500, "INTERNAL", error.message);

    return okList(data ?? [], {
      page,
      pageSize,
      total: count ?? 0,
    });
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
