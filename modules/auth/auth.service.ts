import { hashPassword, verifyPassword } from "@/lib/auth/password";
import { createServerSession } from "@/lib/auth/session";
import { createSessionToken } from "@/lib/auth/token";
import { AppError } from "@/lib/utils/api";

import type { LoginInput, RegisterInput } from "./auth.schemas";
import { authRepository } from "./auth.repository";

export const authService = {
  async register(input: RegisterInput) {
    const fullName = input.fullName.trim();
    const email = input.email.trim().toLowerCase();
    const phone = input.phone?.trim() || undefined;
    const timezone = input.timezone.trim() || "UTC";
    const existing = await authRepository.findUserByEmail(email);

    if (existing) {
      throw new AppError("Email already registered", 409, "EMAIL_TAKEN");
    }

    const passwordHash = await hashPassword(input.password);

    return authRepository.createUser({
      fullName,
      email,
      phone,
      passwordHash,
      timezone,
      role: input.role
    });
  },

  async login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();
    const user = await authRepository.findUserByEmail(email);

    if (!user || !(await verifyPassword(input.password, user.passwordHash))) {
      throw new AppError("Invalid credentials", 401, "INVALID_CREDENTIALS");
    }

    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 14);
    const sessionId = await createServerSession(user.id, expiresAt);
    const token = createSessionToken(sessionId, user.id, expiresAt);

    return { user, token, expiresAt };
  }
};
