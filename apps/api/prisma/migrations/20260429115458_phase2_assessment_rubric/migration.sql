-- CreateEnum
CREATE TYPE "AssessmentType" AS ENUM ('ASSIGNMENT', 'STUDIO_REVIEW', 'PRESENTATION', 'EXAM', 'PORTFOLIO_REVIEW', 'PEER_REVIEW');

-- CreateTable
CREATE TABLE "Assessment" (
    "id" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "assessmentType" "AssessmentType" NOT NULL DEFAULT 'ASSIGNMENT',
    "outcomeContributing" BOOLEAN NOT NULL DEFAULT true,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentCLOMapping" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "cloId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentCLOMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AssessmentPIMapping" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "piId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AssessmentPIMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Rubric" (
    "id" TEXT NOT NULL,
    "assessmentId" TEXT NOT NULL,
    "versionLabel" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Rubric_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RubricCriterion" (
    "id" TEXT NOT NULL,
    "rubricId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "position" INTEGER NOT NULL,
    "maxScore" DECIMAL(6,2) NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RubricCriterion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RubricLevel" (
    "id" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "description" TEXT,
    "score" DECIMAL(6,2) NOT NULL,
    "position" INTEGER NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RubricLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RubricCriterionCLOMapping" (
    "id" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,
    "cloId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RubricCriterionCLOMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RubricCriterionPIMapping" (
    "id" TEXT NOT NULL,
    "criterionId" TEXT NOT NULL,
    "piId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RubricCriterionPIMapping_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Assessment_courseVersionId_status_idx" ON "Assessment"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "Assessment_assessmentType_idx" ON "Assessment"("assessmentType");

-- CreateIndex
CREATE UNIQUE INDEX "Assessment_courseVersionId_code_key" ON "Assessment"("courseVersionId", "code");

-- CreateIndex
CREATE INDEX "AssessmentCLOMapping_cloId_status_idx" ON "AssessmentCLOMapping"("cloId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentCLOMapping_assessmentId_cloId_key" ON "AssessmentCLOMapping"("assessmentId", "cloId");

-- CreateIndex
CREATE INDEX "AssessmentPIMapping_piId_status_idx" ON "AssessmentPIMapping"("piId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "AssessmentPIMapping_assessmentId_piId_key" ON "AssessmentPIMapping"("assessmentId", "piId");

-- CreateIndex
CREATE INDEX "Rubric_assessmentId_status_idx" ON "Rubric"("assessmentId", "status");

-- CreateIndex
CREATE INDEX "Rubric_publishedAt_idx" ON "Rubric"("publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Rubric_assessmentId_versionLabel_key" ON "Rubric"("assessmentId", "versionLabel");

-- CreateIndex
CREATE INDEX "RubricCriterion_rubricId_status_idx" ON "RubricCriterion"("rubricId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "RubricCriterion_rubricId_code_key" ON "RubricCriterion"("rubricId", "code");

-- CreateIndex
CREATE INDEX "RubricLevel_criterionId_status_idx" ON "RubricLevel"("criterionId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "RubricLevel_criterionId_label_key" ON "RubricLevel"("criterionId", "label");

-- CreateIndex
CREATE INDEX "RubricCriterionCLOMapping_cloId_status_idx" ON "RubricCriterionCLOMapping"("cloId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "RubricCriterionCLOMapping_criterionId_cloId_key" ON "RubricCriterionCLOMapping"("criterionId", "cloId");

-- CreateIndex
CREATE INDEX "RubricCriterionPIMapping_piId_status_idx" ON "RubricCriterionPIMapping"("piId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "RubricCriterionPIMapping_criterionId_piId_key" ON "RubricCriterionPIMapping"("criterionId", "piId");

-- AddForeignKey
ALTER TABLE "Assessment" ADD CONSTRAINT "Assessment_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentCLOMapping" ADD CONSTRAINT "AssessmentCLOMapping_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentCLOMapping" ADD CONSTRAINT "AssessmentCLOMapping_cloId_fkey" FOREIGN KEY ("cloId") REFERENCES "CLO"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentPIMapping" ADD CONSTRAINT "AssessmentPIMapping_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AssessmentPIMapping" ADD CONSTRAINT "AssessmentPIMapping_piId_fkey" FOREIGN KEY ("piId") REFERENCES "PI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Rubric" ADD CONSTRAINT "Rubric_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCriterion" ADD CONSTRAINT "RubricCriterion_rubricId_fkey" FOREIGN KEY ("rubricId") REFERENCES "Rubric"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricLevel" ADD CONSTRAINT "RubricLevel_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "RubricCriterion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCriterionCLOMapping" ADD CONSTRAINT "RubricCriterionCLOMapping_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "RubricCriterion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCriterionCLOMapping" ADD CONSTRAINT "RubricCriterionCLOMapping_cloId_fkey" FOREIGN KEY ("cloId") REFERENCES "CLO"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCriterionPIMapping" ADD CONSTRAINT "RubricCriterionPIMapping_criterionId_fkey" FOREIGN KEY ("criterionId") REFERENCES "RubricCriterion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RubricCriterionPIMapping" ADD CONSTRAINT "RubricCriterionPIMapping_piId_fkey" FOREIGN KEY ("piId") REFERENCES "PI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
