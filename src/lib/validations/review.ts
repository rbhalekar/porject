import { z } from "zod";

export const reviewCreateSchema = z.object({
  authorName: z.string().trim().min(2).max(120),
  authorEmail: z.string().trim().email().max(254).optional().or(z.literal("")),
  rating: z.coerce.number().int().min(1).max(5),


  body: z.string().trim().min(10).max(4000),
  projectId: z.string().uuid().optional().nullable(),
});

export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>;
