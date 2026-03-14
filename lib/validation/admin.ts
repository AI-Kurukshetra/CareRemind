import { z } from "zod";

export const adminSearchSchema = z.object({
  q: z.string().trim().max(100).optional()
});

export const adminDeactivateSchema = z.object({
  userId: z.string().uuid()
});
