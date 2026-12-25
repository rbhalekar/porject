import { z } from "zod";

export const inquiryCreateSchema = z.object({
  fullName: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email required").max(254),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  company: z.string().trim().max(160).optional().or(z.literal("")),
  serviceId: z.string().uuid().optional().nullable(),
  budgetRange: z.string().trim().max(80).optional().or(z.literal("")),
  message: z.string().trim().min(10, "Tell us a bit more").max(5000),
  source: z.string().trim().max(40).optional(),
});

export type InquiryCreateInput = z.infer<typeof inquiryCreateSchema>;

