import { z } from "zod";

export const checkoutSchema = z.object({
  planCode: z.enum(["FREE", "PREMIUM", "INSTITUTION"]),
  paymentMethod: z.object({
    type: z.enum(["CARD", "UPI", "BANK_TRANSFER"]),
    holderName: z.string().min(2).max(120),
    cardNumber: z.string().min(12).max(19).optional(),
    expiryMonth: z.string().min(1).max(2).optional(),
    expiryYear: z.string().min(2).max(4).optional(),
    upiId: z.string().min(3).max(120).optional(),
    bankName: z.string().min(2).max(120).optional(),
    accountLast4: z.string().regex(/^\d{4}$/).optional()
  })
}).superRefine((value, ctx) => {
  if (value.paymentMethod.type === "CARD") {
    if (!value.paymentMethod.cardNumber) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paymentMethod", "cardNumber"], message: "Card number is required" });
    }
    if (!value.paymentMethod.expiryMonth) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paymentMethod", "expiryMonth"], message: "Expiry month is required" });
    }
    if (!value.paymentMethod.expiryYear) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paymentMethod", "expiryYear"], message: "Expiry year is required" });
    }
  }

  if (value.paymentMethod.type === "UPI" && !value.paymentMethod.upiId) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paymentMethod", "upiId"], message: "UPI ID is required" });
  }

  if (value.paymentMethod.type === "BANK_TRANSFER") {
    if (!value.paymentMethod.bankName) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paymentMethod", "bankName"], message: "Bank name is required" });
    }
    if (!value.paymentMethod.accountLast4) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["paymentMethod", "accountLast4"], message: "Account last 4 is required" });
    }
  }
});
