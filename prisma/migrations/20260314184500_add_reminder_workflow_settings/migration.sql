SET lock_timeout = '2s';
SET statement_timeout = '30s';

ALTER TABLE "public"."medicine_schedules"
  ADD COLUMN IF NOT EXISTS "pushEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "smsEnabled" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "confirmationRequired" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "caregiverConfirmationSms" BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS "snoozeMinutes" INTEGER NOT NULL DEFAULT 10;

ALTER TABLE "public"."reminder_queue"
  ADD COLUMN IF NOT EXISTS "confirmationAlertSentAt" TIMESTAMP(3);
