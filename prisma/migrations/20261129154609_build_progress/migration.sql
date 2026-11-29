-- CreateEnum
CREATE TYPE "BuildProgressStatus" AS ENUM ('IN_PROGRESS', 'COMPLETED');

-- CreateTable
CREATE TABLE "BuildProgress" (
    "id" TEXT NOT NULL,
    "percent" INTEGER NOT NULL DEFAULT 0,
    "status" "BuildProgressStatus" NOT NULL DEFAULT 'IN_PROGRESS',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    "buildId" TEXT NOT NULL,

    CONSTRAINT "BuildProgress_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BuildProgress_userId_idx" ON "BuildProgress"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "BuildProgress_userId_buildId_key" ON "BuildProgress"("userId", "buildId");

-- AddForeignKey
ALTER TABLE "BuildProgress" ADD CONSTRAINT "BuildProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BuildProgress" ADD CONSTRAINT "BuildProgress_buildId_fkey" FOREIGN KEY ("buildId") REFERENCES "Build"("id") ON DELETE CASCADE ON UPDATE CASCADE;
