import twilio from "twilio";

import { AppError } from "@/lib/utils/api";

function getClient() {
  if (process.env.SMS_PROVIDER === "stub") {
    return null;
  }

  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;

  if (!sid || !token) {
    throw new AppError(
      "Twilio credentials are not configured",
      500,
      "SMS_NOT_CONFIGURED"
    );
  }

  return twilio(sid, token);
}

export async function sendSmsNotification(input: {
  to: string;
  body: string;
}) {
  if (process.env.SMS_PROVIDER === "stub") {
    return {
      provider: "stub-sms",
      providerMessageId: input.to
    };
  }

  const from = process.env.TWILIO_FROM_PHONE;

  if (!from) {
    throw new AppError(
      "TWILIO_FROM_PHONE is not configured",
      500,
      "SMS_NOT_CONFIGURED"
    );
  }

  const client = getClient();

  if (!client) {
    throw new AppError("SMS client unavailable", 500, "SMS_NOT_CONFIGURED");
  }

  const message = await client.messages.create({
    to: input.to,
    from,
    body: input.body
  });

  return {
    provider: "twilio",
    providerMessageId: message.sid
  };
}
