import { redis } from "@/lib/redis/client";
import { AppError } from "@/lib/utils/api";

const memoryStore = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() ?? "unknown";
  }

  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function assertRateLimit(
  request: Request,
  key: string,
  limit: number,
  windowSeconds: number
) {
  const ip = getClientIp(request);
  const scopedKey = `rate-limit:${key}:${ip}`;

  try {
    if (!redis) {
      throw new Error("Redis unavailable");
    }

    const count = await redis.incr(scopedKey);

    if (count === 1) {
      await redis.expire(scopedKey, windowSeconds);
    }

    if (count > limit) {
      throw new AppError("Too many requests", 429, "RATE_LIMITED");
    }

    return;
  } catch (error) {
    if (!(error instanceof AppError)) {
      const now = Date.now();
      const entry = memoryStore.get(scopedKey);

      if (!entry || entry.resetAt <= now) {
        memoryStore.set(scopedKey, {
          count: 1,
          resetAt: now + windowSeconds * 1000
        });
        return;
      }

      entry.count += 1;

      if (entry.count > limit) {
        throw new AppError("Too many requests", 429, "RATE_LIMITED");
      }

      return;
    }

    throw error;
  }
}
