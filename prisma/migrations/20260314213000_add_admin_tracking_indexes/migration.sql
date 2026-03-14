SET lock_timeout = '2s';
SET statement_timeout = '30s';

ALTER TABLE "public"."users"
  ADD COLUMN IF NOT EXISTS "deactivatedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "users_fullName_idx"
  ON "public"."users"("fullName");

CREATE INDEX IF NOT EXISTS "medicines_genericName_idx"
  ON "public"."medicines"("genericName");
