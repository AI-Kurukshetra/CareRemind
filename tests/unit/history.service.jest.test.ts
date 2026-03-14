const mockUserFindUnique = jest.fn();
const mockCaregiverFindFirst = jest.fn();
const mockMedicationLogFindMany = jest.fn();
const mockListToday = jest.fn();

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique
    },
    caregiver: {
      findFirst: mockCaregiverFindFirst
    },
    medicationLog: {
      findMany: mockMedicationLogFindMany
    }
  }
}));

jest.mock("@/modules/reminders/reminder.service", () => ({
  reminderService: {
    listToday: mockListToday
  }
}));

import { historyService } from "@/modules/history/history.service";

describe("historyService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("returns the patient family dashboard for a patient user", async () => {
    mockUserFindUnique
      .mockResolvedValueOnce({ id: "user-1", role: "PATIENT" })
      .mockResolvedValueOnce({ id: "user-1", fullName: "Asha", timezone: "UTC" });
    mockListToday.mockResolvedValue({ items: [{ id: "rem-1" }], summary: {} });
    mockMedicationLogFindMany
      .mockResolvedValueOnce([{ id: "log-1" }])
      .mockResolvedValueOnce([{ id: "missed-1" }]);

    const result = await historyService.getFamilyDashboard("user-1");

    expect(mockListToday).toHaveBeenCalledWith("user-1");
    expect(result.summary).toEqual({
      todaysMedications: 1,
      missedDoses: 1,
      medicationHistory: 1
    });
  });

  it("allows an active caregiver with history access to view linked patient history", async () => {
    mockUserFindUnique
      .mockResolvedValueOnce({ id: "cg-1", role: "CAREGIVER" })
      .mockResolvedValueOnce({ id: "patient-1", fullName: "Asha", timezone: "UTC" });
    mockCaregiverFindFirst.mockResolvedValue({
      id: "link-1",
      patientId: "patient-1",
      relationship: "DAUGHTER",
      patient: { id: "patient-1", fullName: "Asha" }
    });
    mockListToday.mockResolvedValue({ items: [], summary: {} });
    mockMedicationLogFindMany
      .mockResolvedValueOnce([])
      .mockResolvedValueOnce([]);

    const result = await historyService.getFamilyDashboard("cg-1", "patient-1");

    expect(mockCaregiverFindFirst).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          caregiverId: "cg-1",
          patientId: "patient-1",
          canViewHistory: true
        })
      })
    );
    expect(result.viewer.relationship).toBe("DAUGHTER");
    expect(result.patient.id).toBe("patient-1");
  });
});
