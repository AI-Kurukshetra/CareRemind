import { z } from "zod";

export const medicationSchema = z.object({
  name: z.string().min(2),
  genericName: z.string().optional(),
  dosage: z.string().min(1).max(100),
  instructions: z.string().optional(),
  notes: z.string().optional(),
  prescriptionImageUrl: z.string().url().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  status: z.enum(["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]).optional()
});

export const medicationUpdateSchema = medicationSchema.partial();
