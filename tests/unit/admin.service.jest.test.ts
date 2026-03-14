const mockUserFindMany = jest.fn();
const mockMedicineFindMany = jest.fn();
const mockUserCount = jest.fn();
const mockMedicineCount = jest.fn();
const mockMedicationLogCount = jest.fn();
const mockReminderQueueCount = jest.fn();
const mockNotificationCount = jest.fn();
const mockPushSubscriptionCount = jest.fn();
const mockUserFindUnique = jest.fn();
const mockUserUpdate = jest.fn();

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    user: {
      findMany: mockUserFindMany,
      count: mockUserCount,
      findUnique: mockUserFindUnique,
      update: mockUserUpdate
    },
    medicine: {
      findMany: mockMedicineFindMany,
      count: mockMedicineCount
    },
    medicationLog: {
      count: mockMedicationLogCount
    },
    reminderQueue: {
      count: mockReminderQueueCount
    },
    notification: {
      count: mockNotificationCount
    },
    pushSubscription: {
      count: mockPushSubscriptionCount
    }
  }
}));

import { adminService } from "@/modules/admin/admin.service";

describe("adminService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("builds the admin dashboard payload", async () => {
    mockUserFindMany.mockResolvedValue([{ id: "user-1" }]);
    mockMedicineFindMany.mockResolvedValue([{ id: "med-1" }]);
    mockUserCount
      .mockResolvedValueOnce(10)
      .mockResolvedValueOnce(8)
      .mockResolvedValueOnce(2);
    mockMedicineCount
      .mockResolvedValueOnce(15)
      .mockResolvedValueOnce(12);
    mockMedicationLogCount
      .mockResolvedValueOnce(20)
      .mockResolvedValueOnce(16)
      .mockResolvedValueOnce(2);
    mockReminderQueueCount
      .mockResolvedValueOnce(40)
      .mockResolvedValueOnce(5);
    mockNotificationCount.mockResolvedValue(30);
    mockPushSubscriptionCount.mockResolvedValue(9);

    const result = await adminService.getDashboard("asha", 20);

    expect(result.users).toHaveLength(1);
    expect(result.medicines).toHaveLength(1);
    expect(result.adherence.overallRate).toBe(80);
    expect(result.analytics.totalUsers).toBe(10);
  });

  it("deactivates a user and records deactivatedAt", async () => {
    mockUserFindUnique.mockResolvedValue({
      id: "user-2",
      status: "ACTIVE"
    });
    mockUserUpdate.mockResolvedValue({
      id: "user-2",
      status: "DEACTIVATED"
    });

    await adminService.deactivateUser("admin-1", "user-2");

    expect(mockUserUpdate).toHaveBeenCalledWith({
      where: { id: "user-2" },
      data: {
        status: "DEACTIVATED",
        deactivatedAt: expect.any(Date)
      }
    });
  });
});
