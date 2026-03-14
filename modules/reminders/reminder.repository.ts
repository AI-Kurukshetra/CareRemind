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
  listForDay(patientId: string, start: Date, end: Date) {
    return prisma.reminderQueue.findMany({
      where: {
        patientId,
        originalScheduledFor: {
          gte: start,
          lte: end
        }
      },
      include: {
        medicine: true,
        schedule: true,
        medicationLogs: {
          orderBy: { createdAt: "desc" },
          take: 3
        },
        notifications: {
          orderBy: { createdAt: "desc" },
          take: 5
        }
      },
      orderBy: [{ scheduledFor: "asc" }, { createdAt: "asc" }]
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
