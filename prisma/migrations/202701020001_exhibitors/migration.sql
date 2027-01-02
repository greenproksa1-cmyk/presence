-- Exhibitor badges (بطاقات العارضين): hand-entered name, company and booth
-- number, printed as 9 × 13 cm hanging badges from /admin/exhibitors.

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
