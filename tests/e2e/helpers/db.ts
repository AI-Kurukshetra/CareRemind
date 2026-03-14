import { PrismaClient } from "@prisma/client";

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

export async function disconnectTestDb() {
  await prisma.$disconnect();
}
