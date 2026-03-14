import { prisma } from "@/lib/prisma/client";

export const medicineRepository = {
  listByUser(userId: string) {
    return prisma.medicine.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        schedules: {
          orderBy: { createdAt: "asc" }
        },
        prescriptionImages: {
          orderBy: { createdAt: "asc" }
        }
      }
    });
  },
  findById(id: string) {
    return prisma.medicine.findUnique({
      where: { id },
      include: {
        schedules: {
          orderBy: { createdAt: "asc" }
        },
        prescriptionImages: {
          orderBy: { createdAt: "asc" }
        }
      }
    });
  }
};
