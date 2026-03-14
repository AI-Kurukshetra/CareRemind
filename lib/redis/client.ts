import Redis from "ioredis";

declare global {
  // eslint-disable-next-line no-var
  var redis: Redis | null | undefined;
}

function createRedisClient() {
  const url = process.env.REDIS_URL;

  if (!url) {
    return null;
  }

  const client = new Redis(url, {
    maxRetriesPerRequest: 1,
    enableReadyCheck: false,
    lazyConnect: true,
    enableOfflineQueue: false,
    connectTimeout: 1000,
    retryStrategy: () => null
  });

  client.on("error", (error) => {
    console.error("Redis unavailable", error.message);
  });

  return client;
}

export const redis: Redis | null = global.redis ?? createRedisClient();

if (process.env.NODE_ENV !== "production") {
  global.redis = redis;
}
