import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();
  const { id } = await context.params;
  const token = new URL(request.url).searchParams.get("token");

  // Public confirmation lookup is intentionally narrow. Without a service-role
  // reader or RPC, return 501 until confirmation tokens are wired.
  if (!token) {
    return fail(
      501,
      "NOT_IMPLEMENTED",
      "Appointment confirmation lookup requires a token query parameter (coming soon).",
    );
  }

  try {
    const supabase = await createClient();
    // Placeholder: token verification RPC not yet present.
    void supabase;
    void id;
    return fail(
      501,
      "NOT_IMPLEMENTED",
      "Opaque confirmation tokens are not configured yet.",
    );
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
