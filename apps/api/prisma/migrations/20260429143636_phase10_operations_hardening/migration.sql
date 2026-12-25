-- CreateEnum
CREATE TYPE "OperationalDrillType" AS ENUM ('BACKUP_RESTORE', 'DEPLOYMENT_SMOKE', 'SECURITY_REVIEW', 'PRIVACY_REVIEW', 'DATA_EXPORT_REHEARSAL');

-- CreateEnum
CREATE TYPE "OperationalDrillStatus" AS ENUM ('PLANNED', 'PASSED', 'FAILED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "PilotSupportPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "PilotSupportStatus" AS ENUM ('OPEN', 'TRIAGED', 'IN_PROGRESS', 'RESOLVED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "OperationalDrillRecord" (
    "id" TEXT NOT NULL,
    "drillType" "OperationalDrillType" NOT NULL,
    "status" "OperationalDrillStatus" NOT NULL DEFAULT 'PLANNED',
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "notes" TEXT,
    "evidenceUri" TEXT,
    "performedByUserId" TEXT,
    "startedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "OperationalDrillRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PilotSupportRequest" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "priority" "PilotSupportPriority" NOT NULL DEFAULT 'MEDIUM',
    "status" "PilotSupportStatus" NOT NULL DEFAULT 'OPEN',
    "reporterUserId" TEXT,
    "ownerUserId" TEXT,
    "entityType" TEXT,
    "entityId" TEXT,
    "resolutionNote" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PilotSupportRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "OperationalDrillRecord_drillType_status_idx" ON "OperationalDrillRecord"("drillType", "status");

-- CreateIndex
CREATE INDEX "OperationalDrillRecord_performedByUserId_idx" ON "OperationalDrillRecord"("performedByUserId");

-- CreateIndex
CREATE INDEX "OperationalDrillRecord_completedAt_idx" ON "OperationalDrillRecord"("completedAt");

-- CreateIndex
CREATE INDEX "OperationalDrillRecord_createdAt_idx" ON "OperationalDrillRecord"("createdAt");

-- CreateIndex
CREATE INDEX "PilotSupportRequest_status_priority_idx" ON "PilotSupportRequest"("status", "priority");

-- CreateIndex
CREATE INDEX "PilotSupportRequest_category_status_idx" ON "PilotSupportRequest"("category", "status");

-- CreateIndex
CREATE INDEX "PilotSupportRequest_reporterUserId_status_idx" ON "PilotSupportRequest"("reporterUserId", "status");

-- CreateIndex
CREATE INDEX "PilotSupportRequest_ownerUserId_status_idx" ON "PilotSupportRequest"("ownerUserId", "status");

-- CreateIndex
CREATE INDEX "PilotSupportRequest_entityType_entityId_idx" ON "PilotSupportRequest"("entityType", "entityId");

-- CreateIndex
CREATE INDEX "PilotSupportRequest_createdAt_idx" ON "PilotSupportRequest"("createdAt");
