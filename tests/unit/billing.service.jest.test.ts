const mockUserFindUnique = jest.fn();
const mockSubscriptionPlanFindMany = jest.fn();
const mockSubscriptionPlanFindUnique = jest.fn();
const mockSubscriptionFindFirst = jest.fn();
const mockSubscriptionCreate = jest.fn();
const mockSubscriptionUpdate = jest.fn();
const mockPaymentCreate = jest.fn();
const mockInvoiceCreate = jest.fn();
const mockTransaction = jest.fn();
const mockChargePayment = jest.fn();
const mockSendSubscriptionConfirmationEmail = jest.fn();

jest.mock("@/lib/prisma/client", () => ({
  prisma: {
    user: {
      findUnique: mockUserFindUnique
    },
    subscriptionPlan: {
      findMany: mockSubscriptionPlanFindMany,
      findUnique: mockSubscriptionPlanFindUnique
    },
    subscription: {
      findFirst: mockSubscriptionFindFirst
    },
    $transaction: mockTransaction
  }
}));

jest.mock("@/modules/billing/payment.provider", () => ({
  chargePayment: mockChargePayment
}));

jest.mock("@/modules/billing/email.provider", () => ({
  sendSubscriptionConfirmationEmail: mockSendSubscriptionConfirmationEmail
}));

import { billingService } from "@/modules/billing/billing.service";

describe("billingService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockTransaction.mockImplementation(async (callback: (tx: unknown) => unknown) =>
      callback({
        subscription: {
          create: mockSubscriptionCreate,
          update: mockSubscriptionUpdate
        },
        payment: {
          create: mockPaymentCreate
        },
        invoice: {
          create: mockInvoiceCreate
        }
      })
    );
  });

  it("returns billing dashboard data", async () => {
    mockUserFindUnique.mockResolvedValue({
      id: "user-1",
      subscriptions: [],
      payments: []
    });
    mockSubscriptionPlanFindMany.mockResolvedValue([{ id: "plan-1" }]);

    const result = await billingService.getDashboard("user-1");

    expect(result.plans).toHaveLength(1);
    expect(result.currentPlan).toBeNull();
  });

  it("creates subscription, payment, and invoice for a paid plan", async () => {
    mockUserFindUnique.mockResolvedValue({
      id: "user-1",
      fullName: "Asha",
      email: "asha@example.com"
    });
    mockSubscriptionPlanFindUnique.mockResolvedValue({
      id: "plan-2",
      code: "PREMIUM",
      name: "Premium family plan",
      priceMonthly: 3.99,
      isActive: true
    });
    mockSubscriptionFindFirst.mockResolvedValue(null);
    mockChargePayment.mockResolvedValue({
      provider: "stub-payment",
      providerPaymentId: "pay_1",
      gatewayReference: "gw_1",
      methodLabel: "Card ending 4242",
      status: "SUCCEEDED"
    });
    mockSubscriptionCreate.mockResolvedValue({
      id: "sub-1",
      plan: { name: "Premium family plan" }
    });
    mockPaymentCreate.mockResolvedValue({ id: "payment-1" });
    mockInvoiceCreate.mockResolvedValue({ id: "invoice-1" });

    const result = await billingService.checkout("user-1", {
      planCode: "PREMIUM",
      paymentMethod: {
        type: "CARD",
        holderName: "Asha",
        cardNumber: "4242424242424242",
        expiryMonth: "12",
        expiryYear: "29"
      }
    });

    expect(mockChargePayment).toHaveBeenCalled();
    expect(mockSubscriptionCreate).toHaveBeenCalled();
    expect(mockPaymentCreate).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: "user-1",
        provider: "stub-payment",
        methodType: "CARD",
        methodLabel: "Card ending 4242",
        receiptEmail: "asha@example.com",
        status: "SUCCEEDED"
      })
    });
    expect(mockSendSubscriptionConfirmationEmail).toHaveBeenCalled();
    expect(result.payment?.id).toBe("payment-1");
  });
});
