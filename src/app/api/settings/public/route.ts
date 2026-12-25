import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { ok, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET() {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("site_settings")
      .select("key, value")
      .eq("is_public", true);

    if (error) return fail(500, "INTERNAL", error.message);

    const map: Record<string, unknown> = {};
    for (const row of data ?? []) {
      map[row.key] = row.value;
    }
    return ok(map);
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
