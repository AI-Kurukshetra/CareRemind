import { z } from "zod";

export const registerSchema = z.object({
  fullName: z.string().min(2).max(150),
  email: z.string().email(),
  password: z.string().min(8),
  phone: z.string().min(7).max(20).optional(),
  timezone: z.string().min(2).max(64).default("UTC"),
  role: z.enum(["PATIENT", "CAREGIVER", "ADMIN", "INSTITUTION"]).default("PATIENT")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});
