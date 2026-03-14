import { z } from "zod";

export const adminSearchSchema = z.object({
  q: z.string().trim().max(100).optional()
});

export const adminListSchema = z.object({
  q: z.string().trim().max(100).optional(),
  take: z.coerce.number().int().min(1).max(100).optional().default(20)
});

export const adminDeactivateSchema = z.object({
  userId: z.string().uuid()
});
