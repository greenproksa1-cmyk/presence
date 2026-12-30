-- Chef card email delivery state.
-- Safe to run twice (ADD COLUMN IF NOT EXISTS), for the Supabase SQL Editor and
-- for `prisma migrate deploy` on the embedded local database.

ALTER TABLE "chef_registrations"
  ADD COLUMN IF NOT EXISTS "email_status" "EmailStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN IF NOT EXISTS "email_error" TEXT,
  ADD COLUMN IF NOT EXISTS "email_sent_at" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "chef_registrations_email_status_idx"
  ON "chef_registrations" ("email_status");
