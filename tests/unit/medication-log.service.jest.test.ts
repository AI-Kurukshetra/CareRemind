const mockReminderFindUnique = jest.fn();
const mockReminderUpdate = jest.fn();
const mockMedicationLogCreate = jest.fn();
const mockSendMissedDoseAlert = jest.fn();

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    reminderQueue: {
      findUnique: mockReminderFindUnique,
      update: mockReminderUpdate
    },
    medicationLog: {
      create: mockMedicationLogCreate
    }
  }
}));

jest.mock("@/modules/notifications/notification.service", () => ({
  notificationService: {
    sendMissedDoseAlert: mockSendMissedDoseAlert
  }
}));

import { medicationLogService } from "@/modules/logs/medication-log.service";

describe("medicationLogService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("updates reminder status and creates a missed log", async () => {
    mockReminderFindUnique.mockResolvedValue({
      id: "rem-1",
      patientId: "user-1",
      medicineId: "med-1",
      medicine: { id: "med-1" }
    });
    mockReminderUpdate.mockResolvedValue({ id: "rem-1" });
    mockMedicationLogCreate.mockResolvedValue({ id: "log-1" });

    await medicationLogService.createForPatient("user-1", "user-1", {
      reminderId: "rem-1",
      medicineId: "med-1",
      status: "MISSED"
    });

    expect(mockReminderUpdate).toHaveBeenCalledWith({
      where: { id: "rem-1" },
      data: expect.objectContaining({
        status: "MISSED",
        respondedAt: expect.any(Date)
      })
    });
    expect(mockSendMissedDoseAlert).toHaveBeenCalledWith("rem-1");
    expect(mockMedicationLogCreate).toHaveBeenCalled();
  });
});
