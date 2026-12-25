"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  appointmentCreateSchema,
  type AppointmentCreateInput,
} from "@/lib/validations/appointment";
import { formatIst } from "@/lib/timezone";
import { FieldError, FormStatus, Label, TextArea, TextInput } from "./field";

type Slot = {
  id: string;
  starts_at: string;
  ends_at: string;
};

export function AppointmentForm() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [slotsError, setSlotsError] = useState<string | null>(null);
  const [status, setStatus] = useState<{ tone: "ok" | "error" | "info"; message: string } | null>(
    null,
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AppointmentCreateInput>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(appointmentCreateSchema) as any,
  });


  useEffect(() => {
    const from = new Date().toISOString();
    const to = new Date(Date.now() + 1000 * 60 * 60 * 24 * 21).toISOString();
    fetch(`/api/availability?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`)
      .then(async (res) => {
        const json = await res.json();
        if (!res.ok || !json.ok) {
          setSlotsError(json?.error?.message || "Could not load availability");
          return;
        }
        setSlots(json.data || []);
      })
      .catch(() => setSlotsError("Could not load availability"));
  }, []);

  const onSubmit = handleSubmit(async (values) => {
    setStatus(null);
    const res = await fetch("/api/appointments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });
    const json = await res.json().catch(() => null);
    if (!res.ok || !json?.ok) {
      setStatus({
        tone: "error",
        message: json?.error?.message || "Could not book appointment.",
      });
      return;
    }
    reset();
    setSlots((prev) => prev.filter((s) => s.id !== values.availabilitySlotId));
    setStatus({
      tone: "ok",
      message: `Booked for ${formatIst(json.data.starts_at)}. Status: ${json.data.status}.`,
    });
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <Label htmlFor="availabilitySlotId">Open slot (Asia/Kolkata)</Label>
        <select
          id="availabilitySlotId"
          className="w-full rounded-md border border-border bg-white px-3 py-2.5 text-sm dark:bg-card"
          {...register("availabilitySlotId")}
          defaultValue=""
        >
          <option value="" disabled>
            {slotsError ? "Availability unavailable" : "Select a time"}
          </option>
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {formatIst(slot.starts_at)} – {formatIst(slot.ends_at, "HH:mm")}
            </option>
          ))}
        </select>
        <FieldError message={errors.availabilitySlotId?.message || slotsError || undefined} />
      </div>
      <div>
        <Label htmlFor="fullName">Full name</Label>
        <TextInput id="fullName" {...register("fullName")} />
        <FieldError message={errors.fullName?.message} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email</Label>
          <TextInput id="email" type="email" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <Label htmlFor="phone">Phone (optional)</Label>
          <TextInput id="phone" {...register("phone")} />
          <FieldError message={errors.phone?.message} />
        </div>
      </div>
      <div>
        <Label htmlFor="notes">Notes (optional)</Label>
        <TextArea id="notes" rows={4} {...register("notes")} />
        <FieldError message={errors.notes?.message} />
      </div>
      {status ? <FormStatus tone={status.tone}>{status.message}</FormStatus> : null}
      <button
        type="submit"
        disabled={isSubmitting || !!slotsError}
        className="rounded-md bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
      >
        {isSubmitting ? "Booking…" : "Book consultation"}
      </button>
    </form>
  );
}
