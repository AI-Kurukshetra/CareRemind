SET lock_timeout = '2s';
SET statement_timeout = '30s';

ALTER TABLE "public"."caregivers"
  ALTER COLUMN "caregiverId" DROP NOT NULL;

ALTER TABLE "public"."caregivers"
  ADD COLUMN IF NOT EXISTS "inviteName" VARCHAR(150),
  ADD COLUMN IF NOT EXISTS "invitePhone" VARCHAR(20),
  ADD COLUMN IF NOT EXISTS "inviteAge" INTEGER,
  ADD COLUMN IF NOT EXISTS "inviteToken" VARCHAR(120),
  ADD COLUMN IF NOT EXISTS "inviteExpiresAt" TIMESTAMP(3);

UPDATE "public"."caregivers" AS c
SET
  "inviteName" = COALESCE(c."inviteName", u."fullName", 'Pending caregiver'),
  "invitePhone" = COALESCE(c."invitePhone", u."phone", 'pending-' || replace(c."id"::text, '-', '')),
  "inviteAge" = COALESCE(c."inviteAge", 18)
FROM "public"."users" AS u
WHERE c."caregiverId" = u."id"
  AND (
    c."inviteName" IS NULL
    OR c."invitePhone" IS NULL
    OR c."inviteAge" IS NULL
  );

UPDATE "public"."caregivers"
SET
  "inviteName" = COALESCE("inviteName", 'Pending caregiver'),
  "invitePhone" = COALESCE("invitePhone", 'pending-' || replace("id"::text, '-', '')),
  "inviteAge" = COALESCE("inviteAge", 18)
WHERE "inviteName" IS NULL
   OR "invitePhone" IS NULL
   OR "inviteAge" IS NULL;

ALTER TABLE "public"."caregivers"
  ALTER COLUMN "inviteName" SET NOT NULL,
  ALTER COLUMN "invitePhone" SET NOT NULL,
  ALTER COLUMN "inviteAge" SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS "caregivers_inviteToken_key"
  ON "public"."caregivers"("inviteToken");

CREATE UNIQUE INDEX IF NOT EXISTS "caregivers_patientId_invitePhone_key"
  ON "public"."caregivers"("patientId", "invitePhone");
