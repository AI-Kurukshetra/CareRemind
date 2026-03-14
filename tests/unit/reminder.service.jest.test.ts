const mockUserFindUnique = jest.fn();
const mockReminderFindUnique = jest.fn();
const mockReminderUpdate = jest.fn();
const mockReminderCreate = jest.fn();
const mockReminderCreateMany = jest.fn();
const mockMedicationLogCreate = jest.fn();
const mockSendCaregiverConfirmationAlert = jest.fn();
const mockDispatchDueReminders = jest.fn();

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique
    },
    reminderQueue: {
      findUnique: mockReminderFindUnique,
      update: mockReminderUpdate,
      create: mockReminderCreate,
      createMany: mockReminderCreateMany
    },
    medicineSchedule: {
      findMany: jest.fn(),
      findUnique: jest.fn()
    }
  }
}));

jest.mock("@/modules/logs/medication-log.service", () => ({
  medicationLogService: {
    create: mockMedicationLogCreate
  }
}));

jest.mock("@/modules/notifications/notification.service", () => ({
  notificationService: {
    sendCaregiverConfirmationAlert: mockSendCaregiverConfirmationAlert,
    dispatchDueReminders: mockDispatchDueReminders
  }
}));

jest.mock("@/modules/reminders/reminder.repository", () => ({
  reminderRepository: {
    listByPatient: jest.fn(),
    listForDay: jest.fn()
  }
}));

import { reminderService } from "@/modules/reminders/reminder.service";

describe("reminderService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("marks a reminder as taken and sends caregiver confirmation SMS", async () => {
    mockReminderFindUnique.mockResolvedValue({
      id: "rem-1",
      patientId: "user-1",
      medicineId: "med-1",
      originalScheduledFor: new Date("2026-03-14T08:00:00.000Z"),
      patient: { fullName: "Asha" },
      medicine: { name: "Metformin" },
      schedule: {
        snoozeMinutes: 10,
        caregiverConfirmationSms: true
      }
    });
    mockReminderUpdate.mockResolvedValue({ id: "rem-1" });
    mockMedicationLogCreate.mockResolvedValue({ id: "log-1" });
    mockSendCaregiverConfirmationAlert.mockResolvedValue({
      sent: 1,
      status: "SENT"
    });

    const result = await reminderService.respond("user-1", "user-1", "rem-1", {
      action: "TAKEN"
    });

    expect(mockReminderUpdate).toHaveBeenNthCalledWith(
      1,
      expect.objectContaining({
        where: { id: "rem-1" },
        data: expect.objectContaining({
          status: "TAKEN",
          respondedAt: expect.any(Date)
        })
      })
    );
    expect(mockMedicationLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        reminderId: "rem-1",
        medicationId: "med-1",
        status: "TAKEN",
        takenAt: expect.any(Date)
      })
    );
    expect(mockSendCaregiverConfirmationAlert).toHaveBeenCalledWith({
      reminderId: "rem-1",
      senderUserId: "user-1",
      action: "TAKEN"
    });
    expect(result.caregiverNotifications.sent).toBe(1);
  });

  it("snoozes a reminder without notifying caregivers", async () => {
    mockReminderFindUnique.mockResolvedValue({
      id: "rem-2",
      patientId: "user-1",
      medicineId: "med-2",
      originalScheduledFor: new Date("2026-03-14T09:00:00.000Z"),
      patient: { fullName: "Asha" },
      medicine: { name: "Amlodipine" },
      schedule: {
        snoozeMinutes: 15,
        caregiverConfirmationSms: true
      }
    });
    mockReminderUpdate.mockResolvedValue({ id: "rem-2" });
    mockMedicationLogCreate.mockResolvedValue({ id: "log-2" });

    await reminderService.respond("user-1", "user-1", "rem-2", {
      action: "SNOOZED"
    });

    expect(mockMedicationLogCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "SNOOZED",
        snoozedUntil: expect.any(Date)
      })
    );
    expect(mockSendCaregiverConfirmationAlert).not.toHaveBeenCalled();
  });
});
