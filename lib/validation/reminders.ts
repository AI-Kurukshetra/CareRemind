import { z } from "zod";

export const reminderSchema = z.object({
  medicineId: z.string().uuid(),
  scheduleId: z.string().uuid(),
  scheduledFor: z.coerce.date(),
  originalScheduledFor: z.coerce.date().optional(),
  snoozedUntil: z.coerce.date().optional(),
  status: z
    .enum([
      "PENDING",
      "QUEUED",
      "SENT",
      "TAKEN",
      "SKIPPED",
      "SNOOZED",
      "MISSED",
      "CANCELLED",
      "FAILED"
    ])
    .optional(),
  retryCount: z.number().int().min(0).optional(),
  metadata: z.record(z.any()).optional()
});
