import { z } from "zod";

const scheduleTypeSchema = z.enum(["DAILY", "WEEKLY", "INTERVAL", "AS_NEEDED"]);

const prescriptionImageSchema = z.object({
  fileName: z.string().min(1).max(255),
  contentType: z.string().startsWith("image/").max(100),
  sizeBytes: z.number().int().positive().max(5 * 1024 * 1024),
  dataUrl: z
    .string()
    .startsWith("data:image/")
    .max(7_000_000)
});

export const medicationScheduleSchema = z
  .object({
    type: scheduleTypeSchema,
    frequencyPerDay: z.number().int().min(1).max(24).optional(),
    intervalHours: z.number().int().min(1).max(168).optional(),
    daysOfWeek: z.array(z.number().int().min(0).max(6)).default([]),
    timesOfDay: z
      .array(z.string().regex(/^([01]\d|2[0-3]):([0-5]\d)$/))
      .min(1)
      .max(12),
    startDate: z.coerce.date(),
    endDate: z.coerce.date().optional(),
    timezone: z.string().min(2).max(64).default("UTC"),
    isActive: z.boolean().optional(),
    pushEnabled: z.boolean().optional(),
    smsEnabled: z.boolean().optional(),
    confirmationRequired: z.boolean().optional(),
    caregiverConfirmationSms: z.boolean().optional(),
    snoozeMinutes: z.number().int().min(5).max(240).optional()
  })
  .superRefine((value, ctx) => {
    if (value.type === "INTERVAL" && !value.intervalHours) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Interval hours are required for interval schedules",
        path: ["intervalHours"]
      });
    }

    if ((value.type === "DAILY" || value.type === "WEEKLY") && !value.frequencyPerDay) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Frequency per day is required for daily or weekly schedules",
        path: ["frequencyPerDay"]
      });
    }

    if (value.type === "WEEKLY" && value.daysOfWeek.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Select at least one day for weekly schedules",
        path: ["daysOfWeek"]
      });
    }
  });

export const medicationSchema = z.object({
  name: z.string().min(2),
  genericName: z.string().optional(),
  dosage: z.string().min(1).max(100),
  instructions: z.string().optional(),
  notes: z.string().optional(),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  status: z.enum(["ACTIVE", "PAUSED", "COMPLETED", "ARCHIVED"]).optional(),
  schedule: medicationScheduleSchema,
  prescriptionImages: z.array(prescriptionImageSchema).max(5).default([])
});

export const medicationUpdateSchema = medicationSchema.partial();
