import { randomUUID } from "crypto";
import { cookies } from "next/headers";

import { AppError } from "@/lib/utils/api";
import { prisma } from "@/lib/prisma/client";
import { verifySessionToken } from "@/lib/auth/token";
import { redis } from "@/lib/redis/client";

const COOKIE_NAME = "careremind-session";
const SESSION_PREFIX = "session";

function getSessionKey(sessionId: string) {
  return `${SESSION_PREFIX}:${sessionId}`;
}

async function setSessionValue(sessionId: string, userId: string, expiresAt: Date) {
  if (!redis) {
    return false;
  }

  try {
    const ttlSeconds = Math.max(
      1,
      Math.floor((expiresAt.getTime() - Date.now()) / 1000)
    );

    await redis.set(getSessionKey(sessionId), userId, "EX", ttlSeconds);
    return true;
  } catch (error) {
    console.warn(
      "Redis session store unavailable during session create",
      error instanceof Error ? error.message : error
    );
    return false;
  }
}

async function getSessionValue(sessionId: string) {
  if (!redis) {
    return { available: false as const, value: null };
  }

  try {
    return {
      available: true as const,
      value: await redis.get(getSessionKey(sessionId))
    };
  } catch (error) {
    console.warn(
      "Redis session store unavailable during session read",
      error instanceof Error ? error.message : error
    );
    return { available: false as const, value: null };
  }
}

async function deleteSessionValue(sessionId: string) {
  if (!redis) {
    return;
  }

  try {
    await redis.del(getSessionKey(sessionId));
  } catch (error) {
    console.warn(
      "Redis session store unavailable during session delete",
      error instanceof Error ? error.message : error
    );
  }
}

export async function createServerSession(userId: string, expiresAt: Date) {
  const sessionId = randomUUID();
  await setSessionValue(sessionId, userId, expiresAt);

  return sessionId;
}

export async function getCurrentUser() {
  const token = cookies().get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const payload = verifySessionToken(token);
  const sessionState = await getSessionValue(payload.sid);

  if (sessionState.available) {
    if (!sessionState.value || sessionState.value !== payload.userId) {
      throw new AppError("Session invalid", 401, "INVALID_SESSION");
    }
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId }
  });

  if (!user) {
    return null;
  }

  return {
    user,
    expiresAt: new Date(payload.exp)
  };
}

export async function requireUser() {
  const session = await getCurrentUser();

  if (!session?.user || session.expiresAt <= new Date()) {
    throw new AppError("Unauthorized", 401, "UNAUTHORIZED");
  }

  return session.user;
}

export function getSessionCookieName() {
  return COOKIE_NAME;
}

export async function destroyCurrentSession() {
  const token = cookies().get(COOKIE_NAME)?.value;

  if (token) {
    try {
      const payload = verifySessionToken(token);
      await deleteSessionValue(payload.sid);
    } catch {
      // Ignore invalid tokens during logout cleanup.
    }

    cookies().delete(COOKIE_NAME);
  }
}
