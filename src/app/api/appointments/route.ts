import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";
import { ok, fail, zodFail, supabaseUnavailable } from "@/lib/api/response";
import { appointmentCreateSchema } from "@/lib/validations/appointment";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { BUSINESS_TIMEZONE } from "@/lib/timezone";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "VALIDATION_ERROR", "Invalid JSON body");
  }

  const parsed = appointmentCreateSchema.safeParse(body);
  if (!parsed.success) return zodFail(parsed.error);

  const ip = clientIp(request);
  const limited = checkRateLimit({
    route: "POST:/api/appointments",
    ip,
    email: parsed.data.email,
    limit: 3,
    windowMs: 60 * 60 * 1000,
  });
  if (!limited.allowed) {
    return fail(429, "RATE_LIMITED", "Too many booking attempts", {
      retryAfterSec: limited.retryAfterSec,
    });
  }

  if (!hasSupabasePublicEnv()) return supabaseUnavailable();

  try {
    const supabase = await createClient();

    const { data: slot, error: slotError } = await supabase
      .from("availability_slots")
      .select("id, starts_at, ends_at, status, timezone")
      .eq("id", parsed.data.availabilitySlotId)
      .maybeSingle();

    if (slotError) return fail(500, "INTERNAL", slotError.message);
    if (!slot || slot.status !== "open") {
      return fail(409, "CONFLICT", "That slot is no longer available");
    }
    if (new Date(slot.starts_at).getTime() <= Date.now()) {
      return fail(409, "CONFLICT", "That slot is in the past");
    }

    const { data, error } = await supabase
      .from("appointments")
      .insert({
        availability_slot_id: slot.id,
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone || null,
        notes: parsed.data.notes || null,
        starts_at: slot.starts_at,
        ends_at: slot.ends_at,
        timezone: slot.timezone || BUSINESS_TIMEZONE,
        status: "pending",
      })
      .select("id, starts_at, ends_at, status, timezone, created_at")
      .single();

    if (error) {
      if (error.code === "23505" || error.message.includes("overlap")) {
        return fail(409, "CONFLICT", "That time was just booked. Please pick another slot.");
      }
      return fail(500, "INTERNAL", error.message);
    }

    return ok(data, 201);
  } catch (e) {
    return fail(500, "INTERNAL", e instanceof Error ? e.message : "Unknown error");
  }
}
