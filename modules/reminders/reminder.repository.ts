import { prisma } from "@/lib/prisma/client";

export const reminderRepository = {
  listByPatient(patientId: string) {
    return prisma.reminderQueue.findMany({
      where: { patientId },
      include: {
        medicine: true,
        schedule: true
      },
      orderBy: { scheduledFor: "asc" }
    });
  },
  findById(id: string) {
    return prisma.reminderQueue.findUnique({
      where: { id },
      include: {
        medicine: true,
        schedule: true
      }
    });
  }
};
