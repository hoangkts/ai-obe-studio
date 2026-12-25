-- CreateEnum
CREATE TYPE "KnowledgeIngestionStatus" AS ENUM ('REGISTERED', 'INGESTED', 'FAILED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EvidenceTagSuggestionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EvidenceTagSource" AS ENUM ('AI_SUGGESTED', 'MANUAL');

-- AlterEnum
ALTER TYPE "AITaskType" ADD VALUE 'EVIDENCE_TAGGING';

-- AlterTable
ALTER TABLE "KnowledgeChunk" ADD COLUMN     "embeddedAt" TIMESTAMP(3),
ADD COLUMN     "embedding" DOUBLE PRECISION[] DEFAULT ARRAY[]::DOUBLE PRECISION[],
ADD COLUMN     "embeddingDimension" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "embeddingModel" TEXT,
ADD COLUMN     "embeddingProvider" TEXT;

-- AlterTable
ALTER TABLE "KnowledgeSource" ADD COLUMN     "chunkCount" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "ingestionError" TEXT,
ADD COLUMN     "ingestionStatus" "KnowledgeIngestionStatus" NOT NULL DEFAULT 'REGISTERED',
ADD COLUMN     "lastIngestedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "EvidenceTagSuggestion" (
    "id" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "suggestedByUsageLogId" TEXT,
    "outcomeType" "OutcomeSnapshotType" NOT NULL,
    "outcomeId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "confidence" DECIMAL(5,4) NOT NULL,
    "rationale" TEXT NOT NULL,
    "status" "EvidenceTagSuggestionStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceTagSuggestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceTag" (
    "id" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "suggestionId" TEXT,
    "outcomeType" "OutcomeSnapshotType" NOT NULL,
    "outcomeId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "source" "EvidenceTagSource" NOT NULL,
    "approvedByUserId" TEXT NOT NULL,
    "approvedAt" TIMESTAMP(3) NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EvidenceTag_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "EvidenceTagSuggestion_evidenceId_status_idx" ON "EvidenceTagSuggestion"("evidenceId", "status");

-- CreateIndex
CREATE INDEX "EvidenceTagSuggestion_outcomeType_outcomeId_idx" ON "EvidenceTagSuggestion"("outcomeType", "outcomeId");

-- CreateIndex
CREATE INDEX "EvidenceTagSuggestion_suggestedByUsageLogId_idx" ON "EvidenceTagSuggestion"("suggestedByUsageLogId");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceTag_suggestionId_key" ON "EvidenceTag"("suggestionId");

-- CreateIndex
CREATE INDEX "EvidenceTag_evidenceId_status_idx" ON "EvidenceTag"("evidenceId", "status");

-- CreateIndex
CREATE INDEX "EvidenceTag_outcomeType_outcomeId_idx" ON "EvidenceTag"("outcomeType", "outcomeId");

-- CreateIndex
CREATE UNIQUE INDEX "EvidenceTag_evidenceId_outcomeType_outcomeId_key" ON "EvidenceTag"("evidenceId", "outcomeType", "outcomeId");

-- AddForeignKey
ALTER TABLE "EvidenceTagSuggestion" ADD CONSTRAINT "EvidenceTagSuggestion_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceTagSuggestion" ADD CONSTRAINT "EvidenceTagSuggestion_suggestedByUsageLogId_fkey" FOREIGN KEY ("suggestedByUsageLogId") REFERENCES "AIUsageLog"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceTag" ADD CONSTRAINT "EvidenceTag_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceTag" ADD CONSTRAINT "EvidenceTag_suggestionId_fkey" FOREIGN KEY ("suggestionId") REFERENCES "EvidenceTagSuggestion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
