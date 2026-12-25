-- CreateEnum
CREATE TYPE "EvidenceSourceType" AS ENUM ('SUBMISSION', 'SUBMISSION_FILE', 'TEACHER_FEEDBACK', 'PEER_REVIEW', 'RUBRIC_SCORE', 'AI_FEEDBACK');

-- CreateEnum
CREATE TYPE "EvidenceReviewStatus" AS ENUM ('PENDING_REVIEW', 'ACCEPTED', 'REJECTED', 'NEEDS_REVISION', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "OutcomeSnapshotType" AS ENUM ('CLO', 'PI', 'PLO');

-- CreateTable
CREATE TABLE "SubmissionFile" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "uploadedByUserId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "sizeBytes" INTEGER,
    "storageProvider" TEXT NOT NULL DEFAULT 'object-storage',
    "bucket" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "checksumSha256" TEXT,
    "metadata" JSONB,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SubmissionFile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TeacherFeedback" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "authorUserId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeacherFeedback_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Evidence" (
    "id" TEXT NOT NULL,
    "programId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "studentUserId" TEXT NOT NULL,
    "assessmentId" TEXT,
    "submissionId" TEXT,
    "submissionFileId" TEXT,
    "teacherFeedbackId" TEXT,
    "peerReviewId" TEXT,
    "sourceType" "EvidenceSourceType" NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "artifactUri" TEXT,
    "mappingSnapshot" JSONB NOT NULL,
    "reviewStatus" "EvidenceReviewStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "reviewedByUserId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Evidence_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EvidenceOutcomeSnapshot" (
    "id" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "outcomeType" "OutcomeSnapshotType" NOT NULL,
    "outcomeId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "parentOutcomeId" TEXT,
    "parentOutcomeCode" TEXT,
    "weight" DECIMAL(5,2),
    "source" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EvidenceOutcomeSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SubmissionFile_objectKey_key" ON "SubmissionFile"("objectKey");

-- CreateIndex
CREATE INDEX "SubmissionFile_submissionId_status_idx" ON "SubmissionFile"("submissionId", "status");

-- CreateIndex
CREATE INDEX "SubmissionFile_uploadedByUserId_idx" ON "SubmissionFile"("uploadedByUserId");

-- CreateIndex
CREATE INDEX "SubmissionFile_bucket_objectKey_idx" ON "SubmissionFile"("bucket", "objectKey");

-- CreateIndex
CREATE INDEX "TeacherFeedback_submissionId_status_idx" ON "TeacherFeedback"("submissionId", "status");

-- CreateIndex
CREATE INDEX "TeacherFeedback_authorUserId_idx" ON "TeacherFeedback"("authorUserId");

-- CreateIndex
CREATE INDEX "Evidence_programId_status_idx" ON "Evidence"("programId", "status");

-- CreateIndex
CREATE INDEX "Evidence_courseId_status_idx" ON "Evidence"("courseId", "status");

-- CreateIndex
CREATE INDEX "Evidence_courseVersionId_status_idx" ON "Evidence"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "Evidence_studentUserId_status_idx" ON "Evidence"("studentUserId", "status");

-- CreateIndex
CREATE INDEX "Evidence_assessmentId_status_idx" ON "Evidence"("assessmentId", "status");

-- CreateIndex
CREATE INDEX "Evidence_reviewStatus_status_idx" ON "Evidence"("reviewStatus", "status");

-- CreateIndex
CREATE INDEX "Evidence_createdAt_idx" ON "Evidence"("createdAt");

-- CreateIndex
CREATE INDEX "EvidenceOutcomeSnapshot_evidenceId_outcomeType_idx" ON "EvidenceOutcomeSnapshot"("evidenceId", "outcomeType");

-- CreateIndex
CREATE INDEX "EvidenceOutcomeSnapshot_outcomeType_outcomeId_idx" ON "EvidenceOutcomeSnapshot"("outcomeType", "outcomeId");

-- AddForeignKey
ALTER TABLE "SubmissionFile" ADD CONSTRAINT "SubmissionFile_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TeacherFeedback" ADD CONSTRAINT "TeacherFeedback_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_courseId_fkey" FOREIGN KEY ("courseId") REFERENCES "Course"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_assessmentId_fkey" FOREIGN KEY ("assessmentId") REFERENCES "Assessment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_submissionFileId_fkey" FOREIGN KEY ("submissionFileId") REFERENCES "SubmissionFile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_teacherFeedbackId_fkey" FOREIGN KEY ("teacherFeedbackId") REFERENCES "TeacherFeedback"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Evidence" ADD CONSTRAINT "Evidence_peerReviewId_fkey" FOREIGN KEY ("peerReviewId") REFERENCES "PeerReview"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EvidenceOutcomeSnapshot" ADD CONSTRAINT "EvidenceOutcomeSnapshot_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
