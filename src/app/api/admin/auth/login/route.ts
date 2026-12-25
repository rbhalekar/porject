import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { ok, fail, zodFail, supabaseUnavailable } from "@/lib/api/response";
import { adminLoginSchema } from "@/lib/validations/admin-auth";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "Invalid JSON body");
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) return zodFail(parsed.error);

  const limited = checkRateLimit({
    route: "POST:/api/admin/auth/login",
    ip: clientIp(request),
    email: parsed.data.email,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!limited.allowed) {
    return fail(429, "RATE_LIMITED", "Too many login attempts", {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return fail(401, "UNAUTHORIZED", "Invalid email or password");
    }

    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("user_id, role, is_active, display_name")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (!profile?.is_active) {
      await supabase.auth.signOut();
      return fail(403, "FORBIDDEN", "Active admin profile required");
    }

    return ok({
      user: { id: data.user.id, email: data.user.email },
      profile,
    });
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
