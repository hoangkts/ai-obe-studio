-- CreateEnum
CREATE TYPE "AITaskType" AS ENUM ('CRITIQUE', 'TUTOR', 'RAG_RETRIEVAL');

-- CreateEnum
CREATE TYPE "AIFeedbackType" AS ENUM ('CRITIQUE', 'TUTOR');

-- CreateEnum
CREATE TYPE "AIUsageDeclarationType" AS ENUM ('NO_AI_USED', 'BRAINSTORMING', 'LANGUAGE_REFINEMENT', 'CRITIQUE', 'PRECEDENT_SEARCH', 'IMAGE_REFERENCE_GENERATION', 'OTHER');

-- AlterTable
ALTER TABLE "Evidence" ADD COLUMN     "aiFeedbackId" TEXT;

-- CreateTable
CREATE TABLE "AIUsageDeclaration" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "studentUserId" TEXT NOT NULL,
    "usageType" "AIUsageDeclarationType" NOT NULL,
    "description" TEXT,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AIUsageDeclaration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeSource" (
    "id" TEXT NOT NULL,
    "courseVersionId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "uri" TEXT,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KnowledgeSource_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KnowledgeChunk" (
    "id" TEXT NOT NULL,
    "knowledgeSourceId" TEXT NOT NULL,
    "sectionLabel" TEXT,
    "content" TEXT NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "KnowledgeChunk_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIUsageLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "courseVersionId" TEXT,
    "submissionId" TEXT,
    "taskType" "AITaskType" NOT NULL,
    "promptMetadata" JSONB NOT NULL,
    "model" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL DEFAULT 0,
    "outputTokens" INTEGER NOT NULL DEFAULT 0,
    "sourceDocuments" JSONB,
    "outputType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AIUsageLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AIFeedback" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "usageLogId" TEXT NOT NULL,
    "requestedByUserId" TEXT,
    "feedbackType" "AIFeedbackType" NOT NULL DEFAULT 'CRITIQUE',
    "advisoryNotice" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "structuredResponse" JSONB NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AIFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AIUsageDeclaration_submissionId_status_idx" ON "AIUsageDeclaration"("submissionId", "status");

-- CreateIndex
CREATE INDEX "AIUsageDeclaration_studentUserId_idx" ON "AIUsageDeclaration"("studentUserId");

-- CreateIndex
CREATE UNIQUE INDEX "AIUsageDeclaration_submissionId_usageType_key" ON "AIUsageDeclaration"("submissionId", "usageType");

-- CreateIndex
CREATE INDEX "KnowledgeSource_courseVersionId_status_idx" ON "KnowledgeSource"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "KnowledgeSource_title_idx" ON "KnowledgeSource"("title");

-- CreateIndex
CREATE INDEX "KnowledgeChunk_knowledgeSourceId_status_idx" ON "KnowledgeChunk"("knowledgeSourceId", "status");

-- CreateIndex
CREATE INDEX "AIUsageLog_userId_idx" ON "AIUsageLog"("userId");

-- CreateIndex
CREATE INDEX "AIUsageLog_courseVersionId_taskType_idx" ON "AIUsageLog"("courseVersionId", "taskType");

-- CreateIndex
CREATE INDEX "AIUsageLog_submissionId_taskType_idx" ON "AIUsageLog"("submissionId", "taskType");

-- CreateIndex
CREATE INDEX "AIUsageLog_createdAt_idx" ON "AIUsageLog"("createdAt");

-- CreateIndex
CREATE INDEX "AIFeedback_submissionId_status_idx" ON "AIFeedback"("submissionId", "status");

-- CreateIndex
CREATE INDEX "AIFeedback_usageLogId_idx" ON "AIFeedback"("usageLogId");

-- CreateIndex
CREATE INDEX "AIFeedback_requestedByUserId_idx" ON "AIFeedback"("requestedByUserId");

-- CreateIndex
CREATE INDEX "Evidence_aiFeedbackId_idx" ON "Evidence"("aiFeedbackId");

-- AddForeignKey
ALTER TABLE "AIUsageDeclaration" ADD CONSTRAINT "AIUsageDeclaration_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeSource" ADD CONSTRAINT "KnowledgeSource_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KnowledgeChunk" ADD CONSTRAINT "KnowledgeChunk_knowledgeSourceId_fkey" FOREIGN KEY ("knowledgeSourceId") REFERENCES "KnowledgeSource"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIUsageLog" ADD CONSTRAINT "AIUsageLog_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIUsageLog" ADD CONSTRAINT "AIUsageLog_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIFeedback" ADD CONSTRAINT "AIFeedback_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AIFeedback" ADD CONSTRAINT "AIFeedback_usageLogId_fkey" FOREIGN KEY ("usageLogId") REFERENCES "AIUsageLog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_aiFeedbackId_fkey" FOREIGN KEY ("aiFeedbackId") REFERENCES "AIFeedback"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
