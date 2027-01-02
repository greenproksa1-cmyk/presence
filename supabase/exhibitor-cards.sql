-- Exhibitor badges (بطاقات العارضين)
--
-- Run this once in the Supabase SQL Editor before uploading the exhibitor
-- cards patch, then redeploy. Safe to run twice: every statement is guarded.

CREATE TABLE IF NOT EXISTS "exhibitors" (
  "id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "company" TEXT NOT NULL,
  "booth_number" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "exhibitors_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "exhibitors_booth_number_idx"
  ON "exhibitors" ("booth_number");

CREATE INDEX IF NOT EXISTS "exhibitors_created_at_idx"
  ON "exhibitors" ("created_at");
