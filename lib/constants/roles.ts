export const ROLES = {
  PATIENT: "PATIENT",
  CAREGIVER: "CAREGIVER",
  ADMIN: "ADMIN",
  INSTITUTION_ADMIN: "INSTITUTION_ADMIN"
} as const;

export type RoleKey = (typeof ROLES)[keyof typeof ROLES];
