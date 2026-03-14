import type { Prisma } from "@prisma/client";

import { AppError } from "@/lib/utils/api";
import { prisma } from "@/lib/prisma/client";

import { notificationService } from "@/modules/notifications/notification.service";
import { reminderRepository } from "./reminder.repository";
import type { ReminderInput } from "./reminder.schemas";

export const reminderService = {
  list(patientId: string) {
    return reminderRepository.listByPatient(patientId);
  },

  async create(patientId: string, input: ReminderInput) {
    const schedule = await prisma.medicineSchedule.findUnique({
      where: { id: input.scheduleId },
      include: { medicine: true }
    });

    if (!schedule || schedule.medicine.userId !== patientId) {
      throw new AppError("Schedule not found", 404, "SCHEDULE_NOT_FOUND");
    }

    if (schedule.medicineId !== input.medicineId) {
      throw new AppError(
        "Schedule does not belong to medicine",
        400,
        "REMINDER_RELATIONSHIP_INVALID"
      );
    }

    const reminder = await prisma.reminderQueue.create({
      data: {
        patientId,
        medicineId: input.medicineId,
        scheduleId: input.scheduleId,
        scheduledFor: input.scheduledFor,
        originalScheduledFor: input.originalScheduledFor ?? input.scheduledFor,
        snoozedUntil: input.snoozedUntil,
        status: input.status,
        retryCount: input.retryCount ?? 0,
        metadata: input.metadata as Prisma.InputJsonValue | undefined
      },
      include: {
        medicine: true,
        schedule: true
      }
    });

    if (reminder.scheduledFor <= new Date()) {
      await notificationService.dispatchDueReminders(reminder.id);
    }

    return reminder;
  }
};
