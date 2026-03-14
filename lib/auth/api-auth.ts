import { AppError } from "@/lib/utils/api";
import { requireUser } from "@/lib/auth/session";

export async function requireApiUser() {
  const user = await requireUser();

  if (user.status !== "ACTIVE") {
    throw new AppError("User is not active", 403, "USER_INACTIVE");
  }

  return user;
}

export async function requireAdminUser() {
  const user = await requireApiUser();

  if (user.role !== "ADMIN" && user.role !== "INSTITUTION") {
    throw new AppError("Forbidden", 403, "FORBIDDEN");
  }

  return user;
}

export async function requirePlatformAdmin() {
  const user = await requireApiUser();

  if (user.role !== "ADMIN") {
    throw new AppError("Forbidden", 403, "FORBIDDEN");
  }

  return user;
}
