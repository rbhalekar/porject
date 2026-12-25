import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { ok, okList, fail, zodFail, supabaseUnavailable } from "@/lib/api/response";
import { reviewCreateSchema } from "@/lib/validations/review";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";

export async function GET() {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error, count } = await supabase
      .from("reviews")
      .select(
        "id, author_name, rating, body, is_featured, project_id, created_at",
        { count: "exact" },
      )
      .eq("status", "approved")
      .order("created_at", { ascending: false });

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

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "Invalid JSON body");
  }

  const parsed = reviewCreateSchema.safeParse(body);
  if (!parsed.success) return zodFail(parsed.error);

  const ip = clientIp(request);
  const limited = checkRateLimit({
    route: "POST:/api/reviews",
    ip,
    email: parsed.data.authorEmail || undefined,
    limit: 5,
    windowMs: 60 * 60 * 1000,
  });
  if (!limited.allowed) {
    return fail(429, "RATE_LIMITED", "Too many review submissions", {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        author_name: parsed.data.authorName,
        author_email: parsed.data.authorEmail || null,
        rating: parsed.data.rating,
        body: parsed.data.body,
        project_id: parsed.data.projectId || null,
        status: "pending",
        is_featured: false,
      })
      .select("id, status, created_at")
      .single();

    if (error) return fail(500, "INTERNAL", error.message);
    return ok(data, 201);
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
