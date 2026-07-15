-- CreateEnum
CREATE TYPE "Role" AS ENUM ('SUPER_ADMIN', 'FLEET_MANAGER', 'ACCOUNTANT', 'DRIVER');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "role" "Role";

-- Backfill existing rows (dev seed admin) before enforcing NOT NULL
UPDATE "User" SET "role" = 'SUPER_ADMIN' WHERE "role" IS NULL;

ALTER TABLE "User" ALTER COLUMN "role" SET NOT NULL;
