import "server-only";

import { createClient } from "@/lib/supabase/server";
import { hasSupabasePublicEnv } from "@/lib/env";

export type AdminProfile = {
  user_id: string;
  role: "owner" | "admin" | "editor";
  is_active: boolean;
  display_name: string | null;
  email?: string;
};

export async function requireAdminSession(): Promise<
  | { ok: true; profile: AdminProfile }
  | { ok: false; reason: "unconfigured" | "unauthorized" | "forbidden" }
> {
  if (!hasSupabasePublicEnv()) {
    return { ok: false, reason: "unconfigured" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, reason: "unauthorized" };
  }

  const { data: profile, error } = await supabase
    .from("admin_profiles")
    .select("user_id, role, is_active, display_name")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error || !profile || !profile.is_active) {
    return { ok: false, reason: "forbidden" };
  }

  return {
    ok: true,
    profile: {
      ...profile,
      email: user.email,
    },
  };
}
