import { requireAdminSession } from "@/server/admin";
import { ok, fail, supabaseUnavailable } from "@/lib/api/response";

export async function GET() {
  const auth = await requireAdminSession();
  if (!auth.ok) {
    if (auth.reason === "unconfigured") return supabaseUnavailable();
    if (auth.reason === "unauthorized") {
      return fail(401, "UNAUTHORIZED", "Admin session required");
    }
    return fail(403, "FORBIDDEN", "Active admin profile required");
  }
  return ok(auth.profile);
}
