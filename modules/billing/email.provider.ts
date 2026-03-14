import { AppError } from "@/lib/utils/api";

export async function sendSubscriptionConfirmationEmail(input: {
  to: string;
  subject: string;
  body: string;
}) {
  const from = process.env.EMAIL_FROM;

  if (!from) {
    throw new AppError("EMAIL_FROM is not configured", 500, "EMAIL_NOT_CONFIGURED");
  }

  const provider = process.env.EMAIL_PROVIDER ?? "stub";

  if (provider !== "stub") {
    throw new AppError(
      "Configured email provider is not implemented",
      500,
      "EMAIL_PROVIDER_UNSUPPORTED"
    );
  }

  console.info("stub-email", {
    from,
    to: input.to,
    subject: input.subject
  });

  return {
    provider: "stub-email",
    providerMessageId: `mail_${Date.now()}`
  };
}
