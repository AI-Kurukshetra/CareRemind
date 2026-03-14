import type { ReminderQueue } from "@prisma/client";

import { AppError } from "@/lib/utils/api";
import { prisma } from "@/lib/prisma/client";

import { notificationRepository } from "./notification.repository";
import { sendSmsNotification } from "./sms.provider";
import { sendWebPushNotification } from "./push.provider";

function createReminderPayload(reminder: ReminderQueue & {
  medicine: { name: string };
}) {
  return {
    title: "Medication reminder",
    body: `Time to take ${reminder.medicine.name}.`,
    reminderId: reminder.id,
    scheduledFor: reminder.scheduledFor.toISOString(),
    path: "/reminders"
  };
}

async function sendPushToUser(input: {
  userId: string;
  reminderId?: string;
  title: string;
  body: string;
  payload: Record<string, unknown>;
}) {
  const subscriptions = await notificationRepository.findActivePushSubscriptions(
    input.userId
  );
  let successCount = 0;

  for (const subscription of subscriptions) {
    try {
      const result = await sendWebPushNotification({
        endpoint: subscription.endpoint,
        p256dh: subscription.p256dh,
        auth: subscription.auth,
        payload: {
          title: input.title,
          body: input.body,
          ...input.payload
        }
      });

      await notificationRepository.create({
        recipientUserId: input.userId,
        reminderId: input.reminderId,
        channel: "PUSH",
        title: input.title,
        body: input.body,
        provider: result.provider,
        providerMessageId: result.providerMessageId,
        status: "SENT",
        sentAt: new Date()
      });
      successCount += 1;
    } catch (error) {
      await notificationRepository.create({
        recipientUserId: input.userId,
        reminderId: input.reminderId,
        channel: "PUSH",
        title: input.title,
        body: input.body,
        provider: "web-push",
        status: "FAILED",
        failedAt: new Date()
      });

      console.error(error);
    }
  }

  return successCount;
}

async function sendSmsToUser(input: {
  userId: string;
  phone: string | null;
  reminderId?: string;
  title: string;
  body: string;
  caregiverId?: string;
  senderUserId?: string;
}) {
  if (!input.phone) {
    return false;
  }

  try {
    const result = await sendSmsNotification({
      to: input.phone,
      body: input.body
    });

    await notificationRepository.create({
      recipientUserId: input.userId,
      senderUserId: input.senderUserId,
      caregiverId: input.caregiverId,
      reminderId: input.reminderId,
      channel: "SMS",
      title: input.title,
      body: input.body,
      provider: result.provider,
      providerMessageId: result.providerMessageId,
      status: "SENT",
      sentAt: new Date()
    });
    return true;
  } catch (error) {
    await notificationRepository.create({
      recipientUserId: input.userId,
      caregiverId: input.caregiverId,
      reminderId: input.reminderId,
      channel: "SMS",
      title: input.title,
      body: input.body,
      provider: "twilio",
      status: "FAILED",
      failedAt: new Date()
      });

      console.error(error);
      return false;
  }
}

export const notificationService = {
  async sendCaregiverInviteSms(input: {
    phone: string;
    patientName: string;
    inviteeName: string;
    inviteLink: string;
  }) {
    const body = `${input.patientName} invited ${input.inviteeName} to join CareRemind. Accept here: ${input.inviteLink}`;
    const result = await sendSmsNotification({
      to: input.phone,
      body
    });

    return {
      provider: result.provider,
      providerMessageId: result.providerMessageId,
      body
    };
  },

  async subscribeToPush(input: {
    userId: string;
    endpoint: string;
    p256dh: string;
    auth: string;
    expirationTime?: number | null;
    userAgent?: string;
  }) {
    return notificationRepository.upsertPushSubscription({
      userId: input.userId,
      endpoint: input.endpoint,
      p256dh: input.p256dh,
      auth: input.auth,
      expirationTime:
        typeof input.expirationTime === "number"
          ? new Date(input.expirationTime)
          : null,
      userAgent: input.userAgent
    });
  },

  async unsubscribeFromPush(userId: string, endpoint: string) {
    await notificationRepository.revokePushSubscription(userId, endpoint);
  },

  async dispatchDueReminders(reminderId?: string) {
    const reminders = await prisma.reminderQueue.findMany({
      where: reminderId
        ? { id: reminderId }
        : {
            status: {
              in: ["PENDING", "QUEUED"]
            },
            scheduledFor: {
              lte: new Date()
            }
          },
      include: {
        patient: true,
        medicine: true,
        schedule: true
      }
    });

    for (const reminder of reminders) {
      const payload = createReminderPayload(reminder);

      const pushCount = reminder.schedule.pushEnabled
        ? await sendPushToUser({
            userId: reminder.patientId,
            reminderId: reminder.id,
            title: payload.title,
            body: payload.body,
            payload
          })
        : 0;
      const smsDelivered = reminder.schedule.smsEnabled
        ? await sendSmsToUser({
            userId: reminder.patientId,
            phone: reminder.patient.phone,
            reminderId: reminder.id,
            title: payload.title,
            body: payload.body
          })
        : false;

      await prisma.reminderQueue.update({
        where: { id: reminder.id },
        data: {
          status: pushCount > 0 || smsDelivered ? "SENT" : "FAILED",
          sentAt: pushCount > 0 || smsDelivered ? new Date() : null,
          retryCount:
            pushCount > 0 || smsDelivered
              ? reminder.retryCount
              : reminder.retryCount + 1
        }
      });
    }

    return reminders.length;
  },

  async sendMissedDoseAlert(reminderId: string) {
    const reminder = await prisma.reminderQueue.findUnique({
      where: { id: reminderId },
      include: {
        patient: true,
        medicine: true
      }
    });

    if (!reminder) {
      throw new AppError("Reminder not found", 404, "REMINDER_NOT_FOUND");
    }

    const caregivers = await prisma.caregiver.findMany({
      where: {
        patientId: reminder.patientId,
        status: "ACTIVE",
        canReceiveAlerts: true
      },
      include: {
        caregiver: true
      }
    });

    for (const link of caregivers) {
      if (!link.caregiverId || !link.caregiver) {
        continue;
      }

      const title = "Missed dose alert";
      const body = `${reminder.patient.fullName} missed ${reminder.medicine.name}.`;

      await sendPushToUser({
        userId: link.caregiverId,
        reminderId: reminder.id,
        title,
        body,
        payload: {
          title,
          body,
          reminderId: reminder.id,
          path: "/caregivers"
        }
      });

      await sendSmsToUser({
        userId: link.caregiverId,
        phone: link.caregiver.phone,
        reminderId: reminder.id,
        caregiverId: link.id,
        title,
        body
      });
    }

    return caregivers.length;
  },

  async sendCaregiverConfirmationAlert(input: {
    reminderId: string;
    senderUserId: string;
    action: "TAKEN" | "SKIPPED";
  }) {
    const reminder = await prisma.reminderQueue.findUnique({
      where: { id: input.reminderId },
      include: {
        patient: true,
        medicine: true
      }
    });

    if (!reminder) {
      throw new AppError("Reminder not found", 404, "REMINDER_NOT_FOUND");
    }

    const caregivers = await prisma.caregiver.findMany({
      where: {
        patientId: reminder.patientId,
        status: "ACTIVE",
        canReceiveAlerts: true
      },
      include: {
        caregiver: true
      }
    });

    let sent = 0;

    for (const link of caregivers) {
      if (!link.caregiverId || !link.caregiver) {
        continue;
      }

      const title = "Dose confirmation";
      const actionText = input.action === "TAKEN" ? "taken" : "skipped";
      const body = `${reminder.patient.fullName} marked ${reminder.medicine.name} as ${actionText}.`;

      const delivered = await sendSmsToUser({
        userId: link.caregiverId,
        phone: link.caregiver.phone,
        reminderId: reminder.id,
        caregiverId: link.id,
        senderUserId: input.senderUserId,
        title,
        body
      });

      if (delivered) {
        sent += 1;
      }
    }

    return {
      sent,
      status: sent > 0 ? "SENT" : "FAILED"
    } as const;
  }
};
