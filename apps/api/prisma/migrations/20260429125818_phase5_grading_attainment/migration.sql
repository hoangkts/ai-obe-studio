-- CreateEnum
CREATE TYPE "AttainmentFormulaType" AS ENUM ('WEIGHTED_AVERAGE', 'FINAL_ASSESSMENT_ONLY', 'HIGHEST_ACHIEVED_LEVEL', 'LATEST_N_ATTEMPTS', 'THRESHOLD_PASS_FAIL');

-- CreateEnum
CREATE TYPE "AttainmentTargetType" AS ENUM ('CLO', 'PI', 'PLO');

-- CreateEnum
CREATE TYPE "AttainmentRunStatus" AS ENUM ('COMPLETED', 'FAILED', 'ARCHIVED');

-- AlterTable
ALTER TABLE "Evidence" ADD COLUMN     "rubricScoreId" TEXT;

-- CreateTable
CREATE TABLE "RubricScore" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "rubricId" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,
    "scoredByUserId" TEXT NOT NULL,
    "score" DECIMAL(8,4) NOT NULL,
    "feedback" TEXT,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RubricScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttainmentRule" (
    "id" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "targetType" "AttainmentTargetType" NOT NULL,
    "formula" "AttainmentFormulaType" NOT NULL,
    "threshold" DECIMAL(8,4) NOT NULL DEFAULT 50,
    "latestAttempts" INTEGER,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AttainmentRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttainmentCalculationRun" (
    "id" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "status" "AttainmentRunStatus" NOT NULL DEFAULT 'COMPLETED',
    "startedByUserId" TEXT,
    "completedAt" TIMESTAMP(3),
    "errorMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AttainmentCalculationRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttainmentRecord" (
    "id" TEXT NOT NULL,
    "runId" TEXT NOT NULL,
    "ruleId" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "studentUserId" TEXT NOT NULL,
    "targetType" "AttainmentTargetType" NOT NULL,
    "targetId" TEXT NOT NULL,
    "targetCode" TEXT NOT NULL,
    "targetTitle" TEXT NOT NULL,
    "formula" "AttainmentFormulaType" NOT NULL,
    "rawScore" DECIMAL(8,4) NOT NULL,
    "normalizedScore" DECIMAL(8,4) NOT NULL,
    "achieved" BOOLEAN NOT NULL,
    "evidenceCount" INTEGER NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "isManualOverride" BOOLEAN NOT NULL DEFAULT false,
    "overrideReason" TEXT,
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AttainmentRecord_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RubricScore_submissionId_status_idx" ON "RubricScore"("submissionId", "status");

-- CreateIndex
CREATE INDEX "RubricScore_rubricId_status_idx" ON "RubricScore"("rubricId", "status");

-- CreateIndex
CREATE INDEX "RubricScore_criterionId_status_idx" ON "RubricScore"("criterionId", "status");

-- CreateIndex
CREATE INDEX "RubricScore_scoredByUserId_idx" ON "RubricScore"("scoredByUserId");

-- CreateIndex
CREATE UNIQUE INDEX "RubricScore_submissionId_criterionId_key" ON "RubricScore"("submissionId", "criterionId");

-- CreateIndex
CREATE INDEX "AttainmentRule_courseVersionId_status_idx" ON "AttainmentRule"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "AttainmentRule_targetType_formula_idx" ON "AttainmentRule"("targetType", "formula");

-- CreateIndex
CREATE UNIQUE INDEX "AttainmentRule_courseVersionId_targetType_formula_key" ON "AttainmentRule"("courseVersionId", "targetType", "formula");

-- CreateIndex
CREATE INDEX "AttainmentCalculationRun_courseVersionId_status_idx" ON "AttainmentCalculationRun"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "AttainmentCalculationRun_ruleId_status_idx" ON "AttainmentCalculationRun"("ruleId", "status");

-- CreateIndex
CREATE INDEX "AttainmentCalculationRun_createdAt_idx" ON "AttainmentCalculationRun"("createdAt");

-- CreateIndex
CREATE INDEX "AttainmentRecord_runId_status_idx" ON "AttainmentRecord"("runId", "status");

-- CreateIndex
CREATE INDEX "AttainmentRecord_ruleId_status_idx" ON "AttainmentRecord"("ruleId", "status");

-- CreateIndex
CREATE INDEX "AttainmentRecord_courseVersionId_targetType_idx" ON "AttainmentRecord"("courseVersionId", "targetType");

-- CreateIndex
CREATE INDEX "AttainmentRecord_studentUserId_targetType_idx" ON "AttainmentRecord"("studentUserId", "targetType");

-- CreateIndex
CREATE INDEX "AttainmentRecord_targetType_targetId_idx" ON "AttainmentRecord"("targetType", "targetId");

-- CreateIndex
CREATE INDEX "Evidence_rubricScoreId_idx" ON "Evidence"("rubricScoreId");

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_rubricScoreId_fkey" FOREIGN KEY ("rubricScoreId") REFERENCES "RubricScore"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricScore" ADD CONSTRAINT "RubricScore_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricScore" ADD CONSTRAINT "RubricScore_rubricId_fkey" FOREIGN KEY ("rubricId") REFERENCES "Rubric"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricScore" ADD CONSTRAINT "RubricScore_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "RubricCriterion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttainmentRule" ADD CONSTRAINT "AttainmentRule_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttainmentCalculationRun" ADD CONSTRAINT "AttainmentCalculationRun_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttainmentCalculationRun" ADD CONSTRAINT "AttainmentCalculationRun_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "AttainmentRule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttainmentRecord" ADD CONSTRAINT "AttainmentRecord_runId_fkey" FOREIGN KEY ("runId") REFERENCES "AttainmentCalculationRun"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttainmentRecord" ADD CONSTRAINT "AttainmentRecord_ruleId_fkey" FOREIGN KEY ("ruleId") REFERENCES "AttainmentRule"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttainmentRecord" ADD CONSTRAINT "AttainmentRecord_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
