import type {
  Medicine,
  MedicineSchedule,
  NotificationStatus,
  Prisma
} from "@prisma/client";

import { AppError } from "@/lib/utils/api";
import { addMinutes, endOfDay } from "@/lib/utils/date";
import { prisma } from "@/lib/prisma/client";

import { medicationLogService } from "@/modules/logs/medication-log.service";
import { notificationService } from "@/modules/notifications/notification.service";
import { reminderRepository } from "./reminder.repository";
import type {
  ReminderActionInput,
  ReminderInput
} from "./reminder.schemas";
import { getZonedDateParts, zonedTimeToUtc } from "./reminder.utils";

type ScheduleWithMedicine = MedicineSchedule & {
  medicine: Medicine;
};

function uniqueDates(values: Date[]) {
  return Array.from(new Map(values.map((value) => [value.toISOString(), value])).values());
}

function isActiveOnDate(schedule: ScheduleWithMedicine, value: Date) {
  if (value < schedule.startDate) {
    return false;
  }

  if (schedule.endDate && value > schedule.endDate) {
    return false;
  }

  return schedule.medicine.status === "ACTIVE" && schedule.isActive;
}

function buildOccurrencesForDay(
  schedule: ScheduleWithMedicine,
  referenceDate: Date
) {
  const zonedDay = getZonedDateParts(referenceDate, schedule.timezone);
  const dayStart = zonedTimeToUtc(zonedDay, "00:00", schedule.timezone);
  const dayEnd = endOfDay(dayStart);

  if (schedule.endDate && schedule.endDate < dayStart) {
    return [];
  }

  if (schedule.startDate > dayEnd) {
    return [];
  }

  if (schedule.type === "WEEKLY" && !schedule.daysOfWeek.includes(zonedDay.weekday)) {
    return [];
  }

  const occurrences: Date[] = [];

  if (schedule.type === "INTERVAL") {
    const intervalMs = (schedule.intervalHours ?? 0) * 60 * 60 * 1000;

    if (!intervalMs) {
      return [];
    }

    const anchors = schedule.timesOfDay.length ? schedule.timesOfDay : ["09:00"];

    for (const anchor of anchors) {
      let cursor = zonedTimeToUtc(zonedDay, anchor, schedule.timezone);

      while (getZonedDateParts(cursor, schedule.timezone).day === zonedDay.day) {
        if (isActiveOnDate(schedule, cursor)) {
          occurrences.push(cursor);
        }

        cursor = new Date(cursor.getTime() + intervalMs);
      }
    }

    return uniqueDates(occurrences).sort(
      (left, right) => left.getTime() - right.getTime()
    );
  }

  const times = schedule.timesOfDay.length ? schedule.timesOfDay : ["09:00"];

  for (const time of times) {
    const occurrence = zonedTimeToUtc(zonedDay, time, schedule.timezone);

    if (isActiveOnDate(schedule, occurrence)) {
      occurrences.push(occurrence);
    }
  }

  return occurrences.sort((left, right) => left.getTime() - right.getTime());
}

async function ensureTodayQueue(patientId: string, referenceDate = new Date()) {
  const schedules = await prisma.medicineSchedule.findMany({
    where: {
      isActive: true,
      medicine: {
        userId: patientId,
        status: "ACTIVE"
      }
    },
    include: {
      medicine: true
    }
  });

  const reminders = schedules.flatMap((schedule) =>
    buildOccurrencesForDay(schedule, referenceDate).map((occurrence) => ({
      patientId,
      medicineId: schedule.medicineId,
      scheduleId: schedule.id,
      scheduledFor: occurrence,
      originalScheduledFor: occurrence,
      status: "PENDING" as const,
      metadata: {
        pushEnabled: schedule.pushEnabled,
        smsEnabled: schedule.smsEnabled,
        confirmationRequired: schedule.confirmationRequired,
        caregiverConfirmationSms: schedule.caregiverConfirmationSms,
        snoozeMinutes: schedule.snoozeMinutes
      } as Prisma.InputJsonValue
    }))
  );

  if (reminders.length) {
    await prisma.reminderQueue.createMany({
      data: reminders,
      skipDuplicates: true
    });
  }
}

function getSummary(items: Awaited<ReturnType<typeof reminderRepository.listForDay>>) {
  return {
    total: items.length,
    dueNow: items.filter((item) => item.status === "SENT" || item.status === "PENDING")
      .length,
    taken: items.filter((item) => item.status === "TAKEN").length,
    skipped: items.filter((item) => item.status === "SKIPPED").length,
    snoozed: items.filter((item) => item.status === "SNOOZED").length
  };
}

function normalizeReminderAction(
  reminder: {
    schedule: {
      snoozeMinutes: number;
      caregiverConfirmationSms: boolean;
    };
  },
  input: ReminderActionInput
) {
  if (input.action === "SNOOZED") {
    const snoozeUntil = addMinutes(
      new Date(),
      input.snoozeMinutes ?? reminder.schedule.snoozeMinutes
    );

    return {
      reminderStatus: "SNOOZED" as const,
      logStatus: "SNOOZED" as const,
      takenAt: undefined,
      skippedAt: undefined,
      snoozedUntil: snoozeUntil,
      caregiverAction: null
    };
  }

  return {
    reminderStatus: input.action,
    logStatus: input.action,
    takenAt: input.action === "TAKEN" ? new Date() : undefined,
    skippedAt: input.action === "SKIPPED" ? new Date() : undefined,
    snoozedUntil: undefined,
    caregiverAction: reminder.schedule.caregiverConfirmationSms ? input.action : null
  };
}

export const reminderService = {
  async listToday(patientId: string) {
    const now = new Date();
    const patient = await prisma.user.findUnique({
      where: { id: patientId },
      select: { timezone: true }
    });

    if (!patient) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    await ensureTodayQueue(patientId, now);
    const patientDay = getZonedDateParts(now, patient.timezone);
    const dayStart = zonedTimeToUtc(patientDay, "00:00", patient.timezone);
    const dayEnd = new Date(
      zonedTimeToUtc(patientDay, "23:59", patient.timezone).getTime() + 59_999
    );

    const items = await reminderRepository.listForDay(
      patientId,
      dayStart,
      dayEnd
    );

    return {
      items,
      summary: getSummary(items)
    };
  },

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
  },

  async respond(
    patientId: string,
    actionByUserId: string,
    reminderId: string,
    input: ReminderActionInput
  ) {
    const reminder = await prisma.reminderQueue.findUnique({
      where: { id: reminderId },
      include: {
        patient: true,
        medicine: true,
        schedule: true
      }
    });

    if (!reminder || reminder.patientId !== patientId) {
      throw new AppError("Reminder not found", 404, "REMINDER_NOT_FOUND");
    }

    const action = normalizeReminderAction(reminder, input);

    await prisma.reminderQueue.update({
      where: { id: reminderId },
      data: {
        status: action.reminderStatus,
        respondedAt: new Date(),
        snoozedUntil: action.snoozedUntil,
        scheduledFor: action.snoozedUntil ?? reminder.originalScheduledFor
      }
    });

    const log = await medicationLogService.create({
      patientId,
      actionByUserId,
      reminderId,
      medicationId: reminder.medicineId,
      status: action.logStatus,
      note: input.note,
      takenAt: action.takenAt,
      skippedAt: action.skippedAt,
      snoozedUntil: action.snoozedUntil
    });

    let caregiverNotifications = {
      sent: 0,
      status: "PENDING" as NotificationStatus
    };

    if (action.caregiverAction) {
      caregiverNotifications =
        await notificationService.sendCaregiverConfirmationAlert({
          reminderId,
          senderUserId: actionByUserId,
          action: action.caregiverAction
        });

      await prisma.reminderQueue.update({
        where: { id: reminderId },
        data: {
          confirmationAlertSentAt:
            caregiverNotifications.sent > 0 ? new Date() : null
        }
      });
    }

    return {
      log,
      caregiverNotifications
    };
  }
};
