import { prisma } from "@/lib/prisma/client";

export const notificationRepository = {
  create(input: {
    recipientUserId: string;
    senderUserId?: string;
    caregiverId?: string;
    reminderId?: string;
    channel: "PUSH" | "SMS";
    title: string;
    body: string;
    provider?: string;
    providerMessageId?: string;
    status?: "PENDING" | "SENT" | "DELIVERED" | "READ" | "FAILED" | "CANCELLED";
    sentAt?: Date;
    failedAt?: Date;
  }) {
    return prisma.notification.create({
      data: input
    });
  },

  findActivePushSubscriptions(userId: string) {
    return prisma.pushSubscription.findMany({
      where: {
        userId,
        status: "ACTIVE"
      }
    });
  },

  upsertPushSubscription(input: {
    userId: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    expirationTime?: Date | null;
    userAgent?: string;
  }) {
    return prisma.pushSubscription.upsert({
      where: { endpoint: input.endpoint },
      update: {
        userId: input.userId,
        p256dh: input.p256dh,
        auth: input.auth,
        expirationTime: input.expirationTime,
        userAgent: input.userAgent,
        status: "ACTIVE"
      },
      create: {
        userId: input.userId,
        endpoint: input.endpoint,
        p256dh: input.p256dh,
        auth: input.auth,
        expirationTime: input.expirationTime,
        userAgent: input.userAgent
      }
    });
  },

  revokePushSubscription(userId: string, endpoint: string) {
    return prisma.pushSubscription.updateMany({
      where: {
        userId,
        endpoint
      },
      data: {
        status: "REVOKED"
      }
    });
  }
};
