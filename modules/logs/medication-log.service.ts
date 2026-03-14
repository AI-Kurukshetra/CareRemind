import { prisma } from "@/lib/prisma/client";
import { AppError } from "@/lib/utils/api";
import { notificationService } from "@/modules/notifications/notification.service";

export const medicationLogService = {
  create(data: {
    patientId: string;
    medicationId: string;
    reminderId: string;
    actionByUserId: string;
    status: "TAKEN" | "SKIPPED" | "SNOOZED" | "MISSED";
    note?: string;
    takenAt?: Date;
    skippedAt?: Date;
    snoozedUntil?: Date;
  }) {
    return prisma.medicationLog.create({
      data: {
        patientId: data.patientId,
        medicineId: data.medicationId,
        reminderId: data.reminderId,
        actionByUserId: data.actionByUserId,
        status: data.status,
        note: data.note,
        takenAt: data.takenAt,
        skippedAt: data.skippedAt,
        snoozedUntil: data.snoozedUntil
      }
    });
  },
  list(patientId: string) {
    return prisma.medicationLog.findMany({
      where: { patientId },
      include: {
        medicine: true,
        reminder: true
      },
      orderBy: { createdAt: "desc" }
    });
  },
  async createForPatient(
    patientId: string,
    actionByUserId: string,
    data: {
      reminderId: string;
      medicineId: string;
      status: "TAKEN" | "SKIPPED" | "SNOOZED" | "MISSED";
      note?: string;
      takenAt?: Date;
      skippedAt?: Date;
      snoozedUntil?: Date;
    }
  ) {
    const reminder = await prisma.reminderQueue.findUnique({
      where: { id: data.reminderId },
      include: { medicine: true }
    });

    if (!reminder || reminder.patientId !== patientId) {
      throw new AppError("Reminder not found", 404, "REMINDER_NOT_FOUND");
    }

    if (reminder.medicineId !== data.medicineId) {
      throw new AppError(
        "Reminder does not belong to medicine",
        400,
        "LOG_RELATIONSHIP_INVALID"
      );
    }

    const reminderStatusMap = {
      TAKEN: "TAKEN",
      SKIPPED: "SKIPPED",
      SNOOZED: "SNOOZED",
      MISSED: "MISSED"
    } as const;

    await prisma.reminderQueue.update({
      where: { id: data.reminderId },
      data: {
        status: reminderStatusMap[data.status],
        respondedAt: new Date(),
        snoozedUntil: data.snoozedUntil
      }
    });

    if (data.status === "MISSED") {
      await notificationService.sendMissedDoseAlert(data.reminderId);
    }

    return this.create({
      patientId,
      actionByUserId,
      reminderId: data.reminderId,
      medicationId: data.medicineId,
      status: data.status,
      note: data.note,
      takenAt: data.takenAt,
      skippedAt: data.skippedAt,
      snoozedUntil: data.snoozedUntil
    });
  }
};
