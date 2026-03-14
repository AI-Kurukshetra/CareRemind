SET lock_timeout = '2s';
SET statement_timeout = '30s';

CREATE INDEX IF NOT EXISTS "reminder_queue_patientId_originalScheduledFor_idx"
  ON "public"."reminder_queue"("patientId", "originalScheduledFor");

CREATE INDEX IF NOT EXISTS "medication_logs_patientId_status_createdAt_idx"
  ON "public"."medication_logs"("patientId", "status", "createdAt");
