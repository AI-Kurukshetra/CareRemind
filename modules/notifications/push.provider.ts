import webpush from "web-push";

import { AppError } from "@/lib/utils/api";

let configured = false;

function ensureConfigured() {
  if (process.env.PUSH_PROVIDER === "stub") {
    return;
  }

  if (configured) {
    return;
  }

  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT;

  if (!publicKey || !privateKey || !subject) {
    throw new AppError(
      "VAPID keys are not configured",
      500,
      "PUSH_NOT_CONFIGURED"
    );
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  configured = true;
}

export async function sendWebPushNotification(input: {
  endpoint: string;
  p256dh: string;
  auth: string;
  payload: Record<string, unknown>;
}) {
  if (process.env.PUSH_PROVIDER === "stub") {
    return {
      provider: "stub-push",
      providerMessageId: input.endpoint
    };
  }

  ensureConfigured();

  const response = await webpush.sendNotification(
    {
      endpoint: input.endpoint,
      keys: {
        p256dh: input.p256dh,
        auth: input.auth
      }
    },
    JSON.stringify(input.payload)
  );

  return {
    provider: "web-push",
    providerMessageId: response.headers?.location ?? input.endpoint
  };
}
