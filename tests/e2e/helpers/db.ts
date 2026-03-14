import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export async function cleanupUserByEmail(email: string) {
  await prisma.user.deleteMany({
    where: { email }
  });
}

export async function createScheduleForMedicine(
  medicineId: string,
  startDate: Date
) {
  return prisma.medicineSchedule.create({
    data: {
      medicineId,
      type: "DAILY",
      startDate,
      timezone: "UTC",
      isActive: true,
      timesOfDay: ["09:00"]
    }
  });
}

export async function createUserForLogin(input: {
  email: string;
  password: string;
  fullName?: string;
}) {
  const passwordHash = await bcrypt.hash(input.password, 12);

  return prisma.user.create({
    data: {
      fullName: input.fullName ?? "Playwright Login User",
      email: input.email,
      passwordHash,
      timezone: "UTC",
      role: "PATIENT",
      status: "ACTIVE"
    }
  });
}

export async function disconnectTestDb() {
  await prisma.$disconnect();
}
