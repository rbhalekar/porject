import { describe, expect, it } from "vitest";
import { inquiryCreateSchema } from "@/lib/validations/inquiry";
import { appointmentCreateSchema } from "@/lib/validations/appointment";
import { reviewCreateSchema } from "@/lib/validations/review";

describe("inquiryCreateSchema", () => {
  it("accepts a valid inquiry", () => {
    const result = inquiryCreateSchema.safeParse({
      fullName: "Rohit Example",
      email: "rohit@example.com",
      message: "We need a new marketing site for our startup.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects short messages", () => {
    const result = inquiryCreateSchema.safeParse({
      fullName: "Rohit",
      email: "rohit@example.com",
      message: "Hi",
    });
    expect(result.success).toBe(false);
  });
});

describe("appointmentCreateSchema", () => {
  it("requires a slot uuid", () => {
    const bad = appointmentCreateSchema.safeParse({
      availabilitySlotId: "not-a-uuid",
      fullName: "Guest",
      email: "guest@example.com",
    });
    expect(bad.success).toBe(false);

    const good = appointmentCreateSchema.safeParse({
      availabilitySlotId: "11111111-1111-4111-8111-111111111111",
      fullName: "Guest",
      email: "guest@example.com",
    });
    expect(good.success).toBe(true);
  });
});

describe("reviewCreateSchema", () => {
  it("keeps rating in 1–5", () => {
    expect(
      reviewCreateSchema.safeParse({
        authorName: "A Client",
        rating: 6,
        body: "Great work overall on the project delivery.",
      }).success,
    ).toBe(false);

    expect(
      reviewCreateSchema.safeParse({
        authorName: "A Client",
        rating: 5,
        body: "Great work overall on the project delivery.",
      }).success,
    ).toBe(true);
  });
});
