export type RegisterInput = {
  fullName: string;
  email: string;
  password: string;
  phone?: string;
  timezone: string;
  role: "PATIENT" | "CAREGIVER" | "ADMIN" | "INSTITUTION";
};

export type LoginInput = {
  email: string;
  password: string;
};
