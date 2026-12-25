import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminLogin = pathname === "/admin/login";
  const isAdminApi = pathname.startsWith("/api/admin");
  const isAdminAuthApi =
    pathname.startsWith("/api/admin/auth/login") ||
    pathname.startsWith("/api/admin/auth/logout");

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  if (isAdminLogin || isAdminAuthApi) {
    return NextResponse.next();
  }

  const { supabaseResponse, user, supabaseConfigured, supabase } =
    await updateSession(request);

  if (!supabaseConfigured) {
    // Allow shells through when env is missing; handlers return 503 for writes.
    if (isAdminApi) {
      return supabaseResponse;
    }
    if (pathname !== "/admin" && !isAdminLogin) {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("reason", "unconfigured");
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  if (!user) {
    if (isAdminApi) {
      return NextResponse.json(
        {
          ok: false,
          error: {
            code: "UNAUTHORIZED",
            message: "Admin session required",
          },
        },
        { status: 401 },
      );
    }
    const url = request.nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (supabase) {
    const { data: profile } = await supabase
      .from("admin_profiles")
      .select("is_active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!profile?.is_active) {
      if (isAdminApi) {
        return NextResponse.json(
          {
            ok: false,
            error: {
              code: "FORBIDDEN",
              message: "Active admin profile required",
            },
          },
          { status: 403 },
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("reason", "forbidden");
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
