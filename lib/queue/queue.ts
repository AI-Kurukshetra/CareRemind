import { AppError } from "@/lib/utils/api";
import { redis } from "@/lib/redis/client";

export async function enqueue(queue: string, payload: Record<string, unknown>) {
  if (!redis) {
    throw new AppError("Redis is not configured", 500, "REDIS_UNAVAILABLE");
  }

  await redis.rpush(queue, JSON.stringify(payload));
}

export async function dequeue<T>(queue: string) {
  if (!redis) {
    throw new AppError("Redis is not configured", 500, "REDIS_UNAVAILABLE");
  }

  const item = await redis.lpop(queue);
  return item ? (JSON.parse(item) as T) : null;
}
