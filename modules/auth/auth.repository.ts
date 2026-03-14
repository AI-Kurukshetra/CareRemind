import { prisma } from "@/lib/prisma/client";

export const authRepository = {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },
  findUserByPhone(phone: string) {
    return prisma.user.findUnique({ where: { phone } });
  },
  createUser(data: {
    fullName: string;
    email: string;
    phone?: string;
    passwordHash: string;
    timezone: string;
    role: "PATIENT" | "CAREGIVER" | "ADMIN" | "INSTITUTION";
  }) {
    return prisma.user.create({
      data: {
        ...data,
        phone: data.phone ?? null
      }
    });
  }
};
