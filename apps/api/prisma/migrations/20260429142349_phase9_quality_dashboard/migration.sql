-- CreateEnum
CREATE TYPE "CQIActionStatus" AS ENUM ('OPEN', 'IN_PROGRESS', 'COMPLETED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "AccreditationExportStatus" AS ENUM ('READY', 'ARCHIVED');

-- CreateTable
CREATE TABLE "CQIAction" (
    "id" TEXT NOT NULL,
    "programId" TEXT,
    "courseVersionId" TEXT,
    "attainmentRecordId" TEXT,
    "targetType" "AttainmentTargetType",
    "targetId" TEXT,
    "targetCode" TEXT,
    "targetTitle" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "rootCause" TEXT,
    "plannedAction" TEXT NOT NULL,
    "ownerUserId" TEXT,
    "dueAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "status" "CQIActionStatus" NOT NULL DEFAULT 'OPEN',
    "createdByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CQIAction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccreditationExportRecord" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "organizationId" TEXT,
    "programId" TEXT,
    "curriculumVersionId" TEXT,
    "courseId" TEXT,
    "courseVersionId" TEXT,
    "cohort" TEXT,
    "academicTerm" TEXT,
    "requestedByUserId" TEXT,
    "filters" JSONB NOT NULL,
    "packageSnapshot" JSONB NOT NULL,
    "evidenceCount" INTEGER NOT NULL DEFAULT 0,
    "attainmentRecordCount" INTEGER NOT NULL DEFAULT 0,
    "cqiActionCount" INTEGER NOT NULL DEFAULT 0,
    "auditLogCount" INTEGER NOT NULL DEFAULT 0,
    "status" "AccreditationExportStatus" NOT NULL DEFAULT 'READY',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccreditationExportRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CQIAction_programId_status_idx" ON "CQIAction"("programId", "status");

-- CreateIndex
CREATE INDEX "CQIAction_courseVersionId_status_idx" ON "CQIAction"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "CQIAction_attainmentRecordId_status_idx" ON "CQIAction"("attainmentRecordId", "status");

-- CreateIndex
CREATE INDEX "CQIAction_targetType_targetId_idx" ON "CQIAction"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "CQIAction_ownerUserId_status_idx" ON "CQIAction"("ownerUserId", "status");

-- CreateIndex
CREATE INDEX "CQIAction_dueAt_idx" ON "CQIAction"("dueAt");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_organizationId_status_idx" ON "AccreditationExportRecord"("organizationId", "status");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_programId_status_idx" ON "AccreditationExportRecord"("programId", "status");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_curriculumVersionId_status_idx" ON "AccreditationExportRecord"("curriculumVersionId", "status");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_courseId_status_idx" ON "AccreditationExportRecord"("courseId", "status");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_courseVersionId_status_idx" ON "AccreditationExportRecord"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_requestedByUserId_idx" ON "AccreditationExportRecord"("requestedByUserId");

-- CreateIndex
CREATE INDEX "AccreditationExportRecord_createdAt_idx" ON "AccreditationExportRecord"("createdAt");

-- AddForeignKey
ALTER TABLE "CQIAction" ADD CONSTRAINT "CQIAction_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CQIAction" ADD CONSTRAINT "CQIAction_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CQIAction" ADD CONSTRAINT "CQIAction_attainmentRecordId_fkey" FOREIGN KEY ("attainmentRecordId") REFERENCES "AttainmentRecord"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccreditationExportRecord" ADD CONSTRAINT "AccreditationExportRecord_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccreditationExportRecord" ADD CONSTRAINT "AccreditationExportRecord_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccreditationExportRecord" ADD CONSTRAINT "AccreditationExportRecord_curriculumVersionId_fkey" FOREIGN KEY ("curriculumVersionId") REFERENCES "CurriculumVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccreditationExportRecord" ADD CONSTRAINT "AccreditationExportRecord_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccreditationExportRecord" ADD CONSTRAINT "AccreditationExportRecord_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
