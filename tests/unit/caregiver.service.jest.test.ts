const mockCaregiverListByPatient = jest.fn();
const mockCaregiverFindByToken = jest.fn();
const mockCaregiverFindByPatientAndPhone = jest.fn();
const mockUserFindUnique = jest.fn();
const mockCaregiverCreate = jest.fn();
const mockCaregiverUpdate = jest.fn();
const mockCaregiverFindFirst = jest.fn();
const mockFindUserByPhone = jest.fn();
const mockFindUserByEmail = jest.fn();
const mockCreateUser = jest.fn();
const mockHashPassword = jest.fn();
const mockSendCaregiverInviteSms = jest.fn();

jest.mock("@/modules/caregivers/caregiver.repository", () => ({
  caregiverRepository: {
    listByPatient: mockCaregiverListByPatient,
    findInviteByToken: mockCaregiverFindByToken,
    findByPatientAndPhone: mockCaregiverFindByPatientAndPhone
  }
}));

jest.mock("@/modules/auth/auth.repository", () => ({
  authRepository: {
    findUserByPhone: mockFindUserByPhone,
    findUserByEmail: mockFindUserByEmail,
    createUser: mockCreateUser
  }
}));

jest.mock("@/modules/notifications/notification.service", () => ({
  notificationService: {
    sendCaregiverInviteSms: mockSendCaregiverInviteSms
  }
}));

jest.mock("@/lib/auth/password", () => ({
  hashPassword: mockHashPassword
}));

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique
    },
    caregiver: {
      create: mockCaregiverCreate,
      update: mockCaregiverUpdate,
      findFirst: mockCaregiverFindFirst
    }
  }
}));

import { caregiverService } from "@/modules/caregivers/caregiver.service";

describe("caregiverService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.APP_URL = "http://localhost:3000";
  });

  it("creates a caregiver invite and sends SMS", async () => {
    mockUserFindUnique.mockResolvedValue({ id: "patient-1", fullName: "Asha" });
    mockCaregiverFindByPatientAndPhone.mockResolvedValue(null);
    mockCaregiverCreate.mockResolvedValue({
      id: "cg-1",
      inviteName: "Nina",
      invitePhone: "+911234567890"
    });

    await caregiverService.invite("patient-1", {
      name: "Nina",
      phone: "+911234567890",
      age: 40,
      relationship: "DAUGHTER"
    });

    expect(mockCaregiverCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        patientId: "patient-1",
        inviteName: "Nina",
        invitePhone: "+911234567890",
        inviteAge: 40,
        relationship: "DAUGHTER"
      }),
      include: { caregiver: true }
    });
    expect(mockSendCaregiverInviteSms).toHaveBeenCalledWith(
      expect.objectContaining({
        phone: "+911234567890",
        patientName: "Asha"
      })
    );
  });

  it("accepts an invite by creating a caregiver account when none exists", async () => {
    mockCaregiverFindByToken.mockResolvedValue({
      id: "cg-1",
      patientId: "patient-1",
      inviteName: "Nina",
      invitePhone: "+911234567890",
      status: "PENDING",
      inviteExpiresAt: new Date(Date.now() + 60_000),
      patient: { fullName: "Asha" }
    });
    mockFindUserByPhone.mockResolvedValue(null);
    mockFindUserByEmail.mockResolvedValue(null);
    mockHashPassword.mockResolvedValue("hashed");
    mockCreateUser.mockResolvedValue({
      id: "user-2",
      fullName: "Nina",
      phone: "+911234567890"
    });
    mockCaregiverFindFirst.mockResolvedValue(null);
    mockCaregiverUpdate.mockResolvedValue({
      id: "cg-1",
      status: "ACTIVE"
    });

    const result = await caregiverService.accept("token-1", {
      fullName: "Nina",
      email: "nina@example.com",
      password: "Password123!",
      timezone: "UTC"
    });

    expect(mockCreateUser).toHaveBeenCalledWith({
      fullName: "Nina",
      email: "nina@example.com",
      phone: "+911234567890",
      passwordHash: "hashed",
      timezone: "UTC",
      role: "CAREGIVER"
    });
    expect(mockCaregiverUpdate).toHaveBeenCalledWith({
      where: { id: "cg-1" },
      data: expect.objectContaining({
        caregiverId: "user-2",
        status: "ACTIVE",
        inviteToken: null
      }),
      include: {
        caregiver: true,
        patient: true
      }
    });
    expect(result.caregiverUser.id).toBe("user-2");
  });
});
