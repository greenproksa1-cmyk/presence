-- Exhibitor badges (بطاقات العارضين)
--
-- Run this once in the Supabase SQL Editor before uploading the exhibitor
-- cards patch, then redeploy. Safe to run twice: every statement is guarded,
-- and the booth -> position rename only happens if the old column is there.

CREATE TABLE IF NOT EXISTS "exhibitors" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "company" TEXT NOT NULL,
  "position" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "exhibitors_pkey" PRIMARY KEY ("id")
);

-- The first version of the table stored a booth number; the badge now carries
-- the exhibitor's position instead. Rename the column in place so the rows
-- already entered keep their data.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'exhibitors' AND column_name = 'booth_number'
  ) AND NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'exhibitors' AND column_name = 'position'
  ) THEN
    ALTER TABLE "exhibitors" RENAME COLUMN "booth_number" TO "position";
  END IF;
END $$;

DROP INDEX IF EXISTS "exhibitors_booth_number_idx";

CREATE INDEX IF NOT EXISTS "exhibitors_position_idx"
  ON "exhibitors" ("position");

CREATE INDEX IF NOT EXISTS "exhibitors_created_at_idx"
  ON "exhibitors" ("created_at");
