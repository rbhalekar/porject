import "server-only";

import { createClient } from "@supabase/supabase-js";

/**
 * Service-role client — server only. Bypasses RLS.
 * Use only after explicit admin auth checks in Route Handlers.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Supabase service role env is not configured");
  }
  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
