import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { ok, fail, zodFail, supabaseUnavailable } from "@/lib/api/response";
import { contactSchema } from "@/lib/validations/contact";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "Invalid JSON body");
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) return zodFail(parsed.error);

  const ip = clientIp(request);
  const limited = checkRateLimit({
    route: "POST:/api/contact",
    ip,
    email: parsed.data.email,
    limit: 10,
    windowMs: 10 * 60 * 1000,
  });
  if (!limited.allowed) {
    return fail(429, "RATE_LIMITED", "Too many requests", {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("inquiries")
      .insert({
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        message: parsed.data.message,
        source: "contact",
        status: "new",
      })
      .select("id, created_at")
      .single();

    if (error) return fail(500, "INTERNAL", error.message);
    return ok(data, 201);
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
