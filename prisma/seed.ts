import { PaymentPlanCode, PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const plans = [
    {
      code: PaymentPlanCode.FREE,
      name: "Free",
      description: "Basic reminders for individual patients",
      priceMonthly: 0,
      caregiverLimit: 1,
      smsEnabled: false,
      analyticsEnabled: false,
      institutionEnabled: false
    },
    {
      code: PaymentPlanCode.PREMIUM,
      name: "Premium",
      description: "Advanced reminders, more caregivers, and analytics",
      priceMonthly: 3.99,
      caregiverLimit: 5,
      smsEnabled: true,
      analyticsEnabled: true,
      institutionEnabled: false
    },
    {
      code: PaymentPlanCode.INSTITUTION,
      name: "Institution",
      description: "Institution-level plan for managed care teams",
      priceMonthly: 39.99,
      caregiverLimit: 1000,
      smsEnabled: true,
      analyticsEnabled: true,
      institutionEnabled: true
    }
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: plan,
      create: plan
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
