import { z } from "zod";

const relationshipSchema = z.enum([
  "SPOUSE",
  "DAUGHTER",
  "SON",
  "DOCTOR",
  "INSTITUTION"
]);

export const caregiverInviteSchema = z.object({
  name: z.string().min(2).max(150),
  phone: z.string().min(7).max(20),
  age: z.number().int().min(18).max(120),
  relationship: relationshipSchema,
  canViewReminders: z.boolean().optional(),
  canViewHistory: z.boolean().optional(),
  canReceiveAlerts: z.boolean().optional()
});

export const caregiverInviteAcceptSchema = z.object({
  fullName: z.string().min(2).max(150),
  email: z.string().email(),
  password: z.string().min(8),
  timezone: z.string().min(2).max(64).default("UTC")
});

export const caregiverInviteResponseSchema = z.object({
  action: z.enum(["ACCEPT"])
});

export type CaregiverRelationship =
  | "SPOUSE"
  | "DAUGHTER"
  | "SON"
  | "DOCTOR"
  | "INSTITUTION";
