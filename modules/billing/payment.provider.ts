import { AppError } from "@/lib/utils/api";

function maskCard(cardNumber?: string) {
  if (!cardNumber) return "Card";
  return `Card ending ${cardNumber.slice(-4)}`;
}

export async function chargePayment(input: {
  amount: number;
  currency: string;
  method: {
    type: "CARD" | "UPI" | "BANK_TRANSFER";
    holderName: string;
    cardNumber?: string;
    upiId?: string;
    bankName?: string;
    accountLast4?: string;
  };
}) {
  const provider = process.env.PAYMENT_PROVIDER ?? "stub";

  if (provider !== "stub") {
    throw new AppError(
      "Configured payment provider is not implemented",
      500,
      "PAYMENT_PROVIDER_UNSUPPORTED"
    );
  }

  const methodLabel =
    input.method.type === "CARD"
      ? maskCard(input.method.cardNumber)
      : input.method.type === "UPI"
        ? `UPI ${input.method.upiId}`
        : `${input.method.bankName} ending ${input.method.accountLast4}`;

  return {
    provider: "stub-payment",
    providerPaymentId: `pay_${Date.now()}`,
    gatewayReference: `gw_${Date.now()}`,
    methodLabel,
    status: "SUCCEEDED" as const
  };
}
