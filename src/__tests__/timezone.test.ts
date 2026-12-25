import { describe, expect, it } from "vitest";
import {
  hasDoubleBookConflict,
  rangesOverlap,
} from "@/lib/timezone";

describe("rangesOverlap", () => {
  it("detects overlapping half-open ranges", () => {
    expect(
      rangesOverlap(
        "2026-04-01T05:30:00.000Z",
        "2026-04-01T06:00:00.000Z",
        "2026-04-01T05:45:00.000Z",
        "2026-04-01T06:15:00.000Z",
      ),
    ).toBe(true);
  });

  it("allows adjacent slots that touch at the boundary", () => {
    expect(
      rangesOverlap(
        "2026-04-01T05:30:00.000Z",
        "2026-04-01T06:00:00.000Z",
        "2026-04-01T06:00:00.000Z",
        "2026-04-01T06:30:00.000Z",
      ),
    ).toBe(false);
  });
});

describe("hasDoubleBookConflict", () => {
  it("flags conflict against pending/confirmed only", () => {
    const existing = [
      {
        startsAt: "2026-04-01T05:30:00.000Z",
        endsAt: "2026-04-01T06:00:00.000Z",
        status: "cancelled",
      },
      {
        startsAt: "2026-04-01T06:00:00.000Z",
        endsAt: "2026-04-01T06:30:00.000Z",
        status: "confirmed",
      },
    ];

    expect(
      hasDoubleBookConflict(
        {
          startsAt: "2026-04-01T05:30:00.000Z",
          endsAt: "2026-04-01T06:00:00.000Z",
        },
        existing,
      ),
    ).toBe(false);

    expect(
      hasDoubleBookConflict(
        {
          startsAt: "2026-04-01T06:00:00.000Z",
          endsAt: "2026-04-01T06:30:00.000Z",
        },
        existing,
      ),
    ).toBe(true);
  });
});
