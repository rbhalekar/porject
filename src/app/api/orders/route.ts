import { fail } from "@/lib/api/response";

export async function POST() {
  return fail(
    501,
    "NOT_IMPLEMENTED",
    "Checkout is disabled until paid products are authorized.",
  );
}
