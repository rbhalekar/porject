import { NextResponse } from "next/server";
import type { ZodError } from "zod";

export type ApiErrorCode =
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "NOT_IMPLEMENTED"
  | "SERVICE_UNAVAILABLE"
  | "INTERNAL";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}


export function okList<T>(
  data: T[],
  meta: { page: number; pageSize: number; total: number },
  init?: ResponseInit,
) {
  return NextResponse.json({ ok: true, data, meta }, { status: 200, ...init });
}

export function fail(
  status: number,
  code: ApiErrorCode,
  message: string,
  details?: unknown,
) {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status },
  );
}

export function zodFail(error: ZodError) {
  return fail(400, "VALIDATION_ERROR", "Request validation failed", error.flatten());
}

export function supabaseUnavailable() {
  return fail(
    503,
    "SERVICE_UNAVAILABLE",
    "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (and server keys as needed).",
  );
}
