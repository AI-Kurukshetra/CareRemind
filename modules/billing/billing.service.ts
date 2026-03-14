import { PaymentPlanCode, SubscriptionStatus } from "@prisma/client";

import { SubscriptionConfirmationEmail } from "@/emails/subscription-confirmation";
import { prisma } from "@/lib/prisma/client";
import { AppError } from "@/lib/utils/api";
import { chargePayment } from "./payment.provider";
import { sendSubscriptionConfirmationEmail } from "./email.provider";
import type { CheckoutInput } from "./billing.schemas";

function currency(amount: number) {
  return amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD"
  });
}

function invoiceNumber() {
  return `INV-${Date.now()}`;
}

export const billingService = {
  async getDashboard(userId: string) {
    const [user, plans] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        include: {
          subscriptions: {
            where: {
              status: {
                in: ["TRIALING", "ACTIVE", "PAST_DUE"]
              }
            },
            include: { plan: true },
            orderBy: { createdAt: "desc" },
            take: 1
          },
          payments: {
            orderBy: { createdAt: "desc" },
            take: 5
          }
        }
      }),
      prisma.subscriptionPlan.findMany({
        where: { isActive: true },
        orderBy: { priceMonthly: "asc" }
      })
    ]);

    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const subscription = user.subscriptions[0] ?? null;

    return {
      currentPlan: subscription?.plan ?? null,
      currentSubscription: subscription,
      recentPayments: user.payments,
      plans
    };
  },

  async checkout(userId: string, input: CheckoutInput) {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      throw new AppError("User not found", 404, "USER_NOT_FOUND");
    }

    const plan = await prisma.subscriptionPlan.findUnique({
      where: { code: input.planCode as PaymentPlanCode }
    });

    if (!plan || !plan.isActive) {
      throw new AppError("Plan not found", 404, "PLAN_NOT_FOUND");
    }

    const activeSubscription = await prisma.subscription.findFirst({
      where: {
        userId,
        status: {
          in: ["TRIALING", "ACTIVE", "PAST_DUE"]
        }
      },
      orderBy: { createdAt: "desc" }
    });

    if (plan.code === PaymentPlanCode.FREE) {
      const freeSubscription = activeSubscription
        ? await prisma.subscription.update({
            where: { id: activeSubscription.id },
            data: {
              planId: plan.id,
              status: SubscriptionStatus.ACTIVE,
              startsAt: new Date(),
              endsAt: null,
              cancelledAt: null
            },
            include: { plan: true }
          })
        : await prisma.subscription.create({
            data: {
              userId,
              planId: plan.id,
              status: SubscriptionStatus.ACTIVE,
              startsAt: new Date()
            },
            include: { plan: true }
          });

      return {
        subscription: freeSubscription,
        payment: null,
        invoice: null
      };
    }

    const paymentAttempt = await chargePayment({
      amount: Number(plan.priceMonthly),
      currency: "USD",
      method: input.paymentMethod
    });

    return prisma.$transaction(async (tx) => {
      const subscription = activeSubscription
        ? await tx.subscription.update({
            where: { id: activeSubscription.id },
            data: {
              planId: plan.id,
              status: SubscriptionStatus.ACTIVE,
              startsAt: new Date(),
              endsAt: null,
              cancelledAt: null
            },
            include: { plan: true }
          })
        : await tx.subscription.create({
            data: {
              userId,
              planId: plan.id,
              status: SubscriptionStatus.ACTIVE,
              startsAt: new Date()
            },
            include: { plan: true }
          });

      const payment = await tx.payment.create({
        data: {
          userId,
          subscriptionId: subscription.id,
          amount: plan.priceMonthly,
          currency: "USD",
          provider: paymentAttempt.provider,
          providerPaymentId: paymentAttempt.providerPaymentId,
          gatewayReference: paymentAttempt.gatewayReference,
          methodType: input.paymentMethod.type,
          methodLabel: paymentAttempt.methodLabel,
          receiptEmail: user.email,
          status: "SUCCEEDED",
          paidAt: new Date()
        }
      });

      const invoice = await tx.invoice.create({
        data: {
          userId,
          subscriptionId: subscription.id,
          invoiceNumber: invoiceNumber(),
          subtotal: plan.priceMonthly,
          tax: 0,
          total: plan.priceMonthly,
          dueDate: new Date(),
          paidAt: new Date(),
          status: "SUCCEEDED"
        }
      });

      await sendSubscriptionConfirmationEmail({
        to: user.email,
        subject: `${plan.name} subscription confirmed`,
        body: SubscriptionConfirmationEmail({
          fullName: user.fullName,
          planName: plan.name,
          amount: currency(Number(plan.priceMonthly))
        })
      });

      return {
        subscription,
        payment,
        invoice
      };
    });
  }
};
