import { prisma } from "@/lib/prisma/client";

export const medicineRepository = {
  listByUser(userId: string) {
    return prisma.medicine.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        schedules: true
      }
    });
  },
  findById(id: string) {
    return prisma.medicine.findUnique({
      where: { id },
      include: {
        schedules: true
      }
    });
  }
};
