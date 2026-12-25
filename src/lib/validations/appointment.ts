import { z } from "zod";

export const appointmentCreateSchema = z.object({
  availabilitySlotId: z.string().uuid("Select a valid slot"),
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type AppointmentCreateInput = z.infer<typeof appointmentCreateSchema>;

const isoOrDate = z
  .string()
  .min(4)
  .refine((value) => !Number.isNaN(Date.parse(value)), {
    message: "Invalid date",
  });

export const availabilityQuerySchema = z.object({
  from: isoOrDate,
  to: isoOrDate,
});

