import { z } from "zod";

export const medicationLogSchema = z.object({
  reminderId: z.string().uuid(),
  medicineId: z.string().uuid(),
  status: z.enum(["TAKEN", "SKIPPED", "SNOOZED", "MISSED"]),
  note: z.string().max(1000).optional(),
  takenAt: z.coerce.date().optional(),
  skippedAt: z.coerce.date().optional(),
  snoozedUntil: z.coerce.date().optional()
});
