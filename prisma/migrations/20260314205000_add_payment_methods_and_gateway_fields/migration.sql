SET lock_timeout = '2s';
SET statement_timeout = '30s';

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'PaymentMethodType'
  ) THEN
    CREATE TYPE "PaymentMethodType" AS ENUM ('CARD', 'UPI', 'BANK_TRANSFER');
  END IF;
END $$;

ALTER TABLE "public"."payments"
  ADD COLUMN IF NOT EXISTS "gatewayReference" VARCHAR(150),
  ADD COLUMN IF NOT EXISTS "methodType" "PaymentMethodType",
  ADD COLUMN IF NOT EXISTS "methodLabel" VARCHAR(100),
  ADD COLUMN IF NOT EXISTS "receiptEmail" VARCHAR(255);

UPDATE "public"."subscription_plans"
SET
  "name" = 'Free',
  "description" = 'Free basic reminders',
  "priceMonthly" = 0
WHERE "code" = 'FREE';

UPDATE "public"."subscription_plans"
SET
  "name" = 'Premium family plan',
  "description" = 'Premium family plan with SMS alerts and caregiver monitoring',
  "priceMonthly" = 3.99
WHERE "code" = 'PREMIUM';

UPDATE "public"."subscription_plans"
SET
  "name" = 'Institutional plan for care homes',
  "description" = 'Institutional plan for care homes with shared care operations',
  "priceMonthly" = 33.99
WHERE "code" = 'INSTITUTION';
