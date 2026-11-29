-- CreateEnum
CREATE TYPE "BuildStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'HIDDEN', 'BLOCKED');

-- DropIndex
DROP INDEX "Build_userId_idx";

-- AlterTable
ALTER TABLE "Build" ADD COLUMN     "downloads" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "publishedAt" TIMESTAMP(3),
ADD COLUMN     "status" "BuildStatus" NOT NULL DEFAULT 'PUBLISHED',
ALTER COLUMN "title" DROP NOT NULL;

-- Existing builds stay public. New rows default to a draft.
UPDATE "Build" SET "publishedAt" = "createdAt" WHERE "status" = 'PUBLISHED';

ALTER TABLE "Build" ALTER COLUMN "status" SET DEFAULT 'DRAFT';

-- CreateIndex
CREATE INDEX "Build_userId_status_idx" ON "Build"("userId", "status");

-- CreateIndex
CREATE INDEX "Build_status_createdAt_idx" ON "Build"("status", "createdAt");
