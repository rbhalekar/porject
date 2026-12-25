import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { okList, fail, zodFail, supabaseUnavailable } from "@/lib/api/response";
import { availabilityQuerySchema } from "@/lib/validations/appointment";
import { endOfDayIst, startOfDayIst } from "@/lib/timezone";

export async function GET(request: Request) {
  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  const { searchParams } = new URL(request.url);
  const parsed = availabilityQuerySchema.safeParse({
    from: searchParams.get("from"),
    to: searchParams.get("to"),
  });
  if (!parsed.success) return zodFail(parsed.error);

  const from = startOfDayIst(parsed.data.from);
  const to = endOfDayIst(parsed.data.to);

  try {
    const supabase = await createClient();
    const { data, error, count } = await supabase
      .from("availability_slots")
      .select("id, starts_at, ends_at, status, timezone", { count: "exact" })
      .eq("status", "open")
      .gt("starts_at", new Date().toISOString())
      .gte("starts_at", from.toISOString())
      .lte("starts_at", to.toISOString())
      .order("starts_at", { ascending: true });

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
