const mockSetCookie = jest.fn();
const mockRegister = jest.fn();
const mockLogin = jest.fn();
const mockAssertTrustedOrigin = jest.fn();
const mockAssertRateLimit = jest.fn();

jest.mock("next/headers", () => ({
  cookies: () => ({
    set: mockSetCookie
  })
}));

jest.mock("@/modules/auth/auth.service", () => ({
  authService: {
    register: mockRegister,
    login: mockLogin
  }
}));

jest.mock("@/lib/security/csrf", () => ({
  assertTrustedOrigin: mockAssertTrustedOrigin
}));

jest.mock("@/lib/security/rate-limit", () => ({
  assertRateLimit: mockAssertRateLimit
}));

import { POST } from "@/app/api/auth/register/route";

describe("POST /api/auth/register", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("registers and logs in a user for JSON requests", async () => {
    mockRegister.mockResolvedValue({
      id: "user-1",
      fullName: "Jane Doe",
      email: "jane@example.com",
      passwordHash: "hashed"
    });
    mockLogin.mockResolvedValue({
      token: "token-1",
      expiresAt: new Date("2026-03-30T10:00:00.000Z")
    });

    const request = new Request("http://localhost:3000/api/auth/register", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        origin: "http://localhost:3000"
      },
      body: JSON.stringify({
        fullName: "Jane Doe",
        email: "jane@example.com",
        password: "Password123!",
        timezone: "UTC",
        role: "PATIENT"
      })
    });

    const response = await POST(request);
    const body = await response.json();

    expect(response.status).toBe(201);
    expect(body.data.email).toBe("jane@example.com");
    expect(mockSetCookie).toHaveBeenCalled();
  });
});
