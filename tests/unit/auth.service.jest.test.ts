const mockFindUserByEmail = jest.fn();
const mockCreateUser = jest.fn();
const mockHashPassword = jest.fn();
const mockVerifyPassword = jest.fn();
const mockCreateServerSession = jest.fn();
const mockCreateSessionToken = jest.fn();

jest.mock("@/modules/auth/auth.repository", () => ({
  authRepository: {
    findUserByEmail: mockFindUserByEmail,
    createUser: mockCreateUser
  }
}));

jest.mock("@/lib/auth/password", () => ({
  hashPassword: mockHashPassword,
  verifyPassword: mockVerifyPassword
}));

jest.mock("@/lib/auth/session", () => ({
  createServerSession: mockCreateServerSession
}));

jest.mock("@/lib/auth/token", () => ({
  createSessionToken: mockCreateSessionToken
}));

import { authService } from "@/modules/auth/auth.service";

describe("authService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("normalizes registration fields before persisting", async () => {
    mockFindUserByEmail.mockResolvedValue(null);
    mockHashPassword.mockResolvedValue("hashed");
    mockCreateUser.mockResolvedValue({ id: "user-1" });

    await authService.register({
      fullName: "  Jane Doe  ",
      email: "  JANE@Example.COM ",
      password: "Password123!",
      phone: "  ",
      timezone: "  UTC  ",
      role: "PATIENT"
    });

    expect(mockFindUserByEmail).toHaveBeenCalledWith("jane@example.com");
    expect(mockCreateUser).toHaveBeenCalledWith({
      fullName: "Jane Doe",
      email: "jane@example.com",
      phone: undefined,
      passwordHash: "hashed",
      timezone: "UTC",
      role: "PATIENT"
    });
  });

  it("rejects duplicate registration emails", async () => {
    mockFindUserByEmail.mockResolvedValue({ id: "existing-user" });

    await expect(
      authService.register({
        fullName: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
        timezone: "UTC",
        role: "PATIENT"
      })
    ).rejects.toMatchObject({
      status: 409,
      code: "EMAIL_TAKEN"
    });
  });

  it("logs a user in with normalized email credentials", async () => {
    mockFindUserByEmail.mockResolvedValue({
      id: "user-1",
      email: "jane@example.com",
      passwordHash: "hashed"
    });
    mockVerifyPassword.mockResolvedValue(true);
    mockCreateServerSession.mockResolvedValue("session-1");
    mockCreateSessionToken.mockReturnValue("token-1");

    const result = await authService.login({
      email: "  JANE@Example.COM ",
      password: "Password123!"
    });

    expect(mockFindUserByEmail).toHaveBeenCalledWith("jane@example.com");
    expect(mockCreateServerSession).toHaveBeenCalledWith(
      "user-1",
      expect.any(Date)
    );
    expect(result.token).toBe("token-1");
  });
});
