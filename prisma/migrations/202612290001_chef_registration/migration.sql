-- Saudi Menu Workshop — chef registration
--
-- Safe to run twice: every statement is guarded, so the same file works in the
-- Supabase SQL Editor and through `prisma migrate deploy` on the embedded
-- local database.

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'ChefSpecialty') THEN
    EXECUTE 'CREATE TYPE "ChefSpecialty" AS ENUM (''EXECUTIVE_CHEF'', ''SOUS_CHEF'', ''STATION_CHEF'', ''COOK'', ''CENTRAL_KITCHEN_SUPERVISOR'', ''CULINARY_TRAINER'', ''OTHER'')';
  END IF;
END
$$;

CREATE SEQUENCE IF NOT EXISTS "chef_number_seq" START WITH 1 INCREMENT BY 1;

CREATE TABLE IF NOT EXISTS "chef_registrations" (
  "id" UUID NOT NULL,
  "chef_number" TEXT NOT NULL,
  "full_name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "email_normalized" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "phone_normalized" TEXT NOT NULL,
  "country_code" TEXT NOT NULL,
  "company" TEXT NOT NULL,
  "origin" TEXT NOT NULL,
  "specialty" "ChefSpecialty" NOT NULL,
  "locale" TEXT NOT NULL DEFAULT 'ar',
  "consent_at" TIMESTAMP(3) NOT NULL,
  "status" "RegistrationStatus" NOT NULL DEFAULT 'CONFIRMED',
  "token_hash" TEXT NOT NULL,
  "token_cipher" TEXT NOT NULL,
  "issued_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "cancelled_at" TIMESTAMP(3),
  CONSTRAINT "chef_registrations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "chef_registrations_chef_number_key"
  ON "chef_registrations" ("chef_number");
CREATE UNIQUE INDEX IF NOT EXISTS "chef_registrations_phone_normalized_key"
  ON "chef_registrations" ("phone_normalized");
CREATE UNIQUE INDEX IF NOT EXISTS "chef_registrations_token_hash_key"
  ON "chef_registrations" ("token_hash");
CREATE INDEX IF NOT EXISTS "chef_registrations_created_at_idx"
  ON "chef_registrations" ("created_at");
CREATE INDEX IF NOT EXISTS "chef_registrations_email_normalized_idx"
  ON "chef_registrations" ("email_normalized");
CREATE INDEX IF NOT EXISTS "chef_registrations_specialty_idx"
  ON "chef_registrations" ("specialty");
CREATE INDEX IF NOT EXISTS "chef_registrations_status_idx"
  ON "chef_registrations" ("status");

-- Same security model as the visitor tables: server-side access only, and no
-- access at all through Supabase's public PostgREST roles.
ALTER TABLE "chef_registrations" ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    REVOKE ALL ON "chef_registrations" FROM anon;
    REVOKE ALL ON SEQUENCE "chef_number_seq" FROM anon;
  END IF;
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'authenticated') THEN
    REVOKE ALL ON "chef_registrations" FROM authenticated;
    REVOKE ALL ON SEQUENCE "chef_number_seq" FROM authenticated;
  END IF;
END
$$;
