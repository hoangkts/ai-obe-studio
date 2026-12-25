-- CreateEnum
CREATE TYPE "ChallengeKind" AS ENUM ('DESIGN', 'ANALYSIS', 'RESEARCH', 'CRITIQUE', 'REFLECTION');

-- CreateEnum
CREATE TYPE "SubmissionStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'RETURNED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CritiqueSessionStatus" AS ENUM ('SCHEDULED', 'COMPLETED', 'CANCELLED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "NotificationStatus" AS ENUM ('UNREAD', 'READ', 'ARCHIVED');

-- CreateTable
CREATE TABLE "StudioProject" (
    "id" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "brief" TEXT,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioProjectCLOMapping" (
    "id" TEXT NOT NULL,
    "studioProjectId" TEXT NOT NULL,
    "cloId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioProjectCLOMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioProjectPIMapping" (
    "id" TEXT NOT NULL,
    "studioProjectId" TEXT NOT NULL,
    "piId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioProjectPIMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Mission" (
    "id" TEXT NOT NULL,
    "studioProjectId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "brief" TEXT,
    "position" INTEGER NOT NULL,
    "opensAt" TIMESTAMP(3),
    "dueAt" TIMESTAMP(3),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Mission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Challenge" (
    "id" TEXT NOT NULL,
    "missionId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "brief" TEXT,
    "kind" "ChallengeKind" NOT NULL DEFAULT 'DESIGN',
    "position" INTEGER NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Challenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChallengeCLOMapping" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "cloId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChallengeCLOMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChallengePIMapping" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "piId" TEXT NOT NULL,
    "weight" DECIMAL(5,2),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ChallengePIMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conundrum" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "context" TEXT,
    "position" INTEGER NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conundrum_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StudioMilestone" (
    "id" TEXT NOT NULL,
    "studioProjectId" TEXT NOT NULL,
    "missionId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "dueAt" TIMESTAMP(3),
    "position" INTEGER NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StudioMilestone_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CritiqueSession" (
    "id" TEXT NOT NULL,
    "studioProjectId" TEXT NOT NULL,
    "missionId" TEXT,
    "title" TEXT NOT NULL,
    "scheduledAt" TIMESTAMP(3),
    "mode" TEXT,
    "status" "CritiqueSessionStatus" NOT NULL DEFAULT 'SCHEDULED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CritiqueSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Submission" (
    "id" TEXT NOT NULL,
    "courseVersionId" TEXT NOT NULL,
    "missionId" TEXT,
    "challengeId" TEXT,
    "studentUserId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT,
    "status" "SubmissionStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submittedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Submission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Reflection" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "authorUserId" TEXT NOT NULL,
    "prompt" TEXT,
    "content" TEXT NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Reflection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PeerReview" (
    "id" TEXT NOT NULL,
    "submissionId" TEXT NOT NULL,
    "reviewerUserId" TEXT NOT NULL,
    "feedback" TEXT NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PeerReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "recipientUserId" TEXT,
    "recipientRole" "MembershipRole",
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "entityType" TEXT,
    "entityId" TEXT,
    "status" "NotificationStatus" NOT NULL DEFAULT 'UNREAD',
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "StudioProject_courseVersionId_status_idx" ON "StudioProject"("courseVersionId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "StudioProject_courseVersionId_code_key" ON "StudioProject"("courseVersionId", "code");

-- CreateIndex
CREATE INDEX "StudioProjectCLOMapping_cloId_status_idx" ON "StudioProjectCLOMapping"("cloId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "StudioProjectCLOMapping_studioProjectId_cloId_key" ON "StudioProjectCLOMapping"("studioProjectId", "cloId");

-- CreateIndex
CREATE INDEX "StudioProjectPIMapping_piId_status_idx" ON "StudioProjectPIMapping"("piId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "StudioProjectPIMapping_studioProjectId_piId_key" ON "StudioProjectPIMapping"("studioProjectId", "piId");

-- CreateIndex
CREATE INDEX "Mission_studioProjectId_status_idx" ON "Mission"("studioProjectId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Mission_studioProjectId_code_key" ON "Mission"("studioProjectId", "code");

-- CreateIndex
CREATE INDEX "Challenge_missionId_status_idx" ON "Challenge"("missionId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Challenge_missionId_code_key" ON "Challenge"("missionId", "code");

-- CreateIndex
CREATE INDEX "ChallengeCLOMapping_cloId_status_idx" ON "ChallengeCLOMapping"("cloId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ChallengeCLOMapping_challengeId_cloId_key" ON "ChallengeCLOMapping"("challengeId", "cloId");

-- CreateIndex
CREATE INDEX "ChallengePIMapping_piId_status_idx" ON "ChallengePIMapping"("piId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "ChallengePIMapping_challengeId_piId_key" ON "ChallengePIMapping"("challengeId", "piId");

-- CreateIndex
CREATE INDEX "Conundrum_challengeId_status_idx" ON "Conundrum"("challengeId", "status");

-- CreateIndex
CREATE INDEX "StudioMilestone_studioProjectId_status_idx" ON "StudioMilestone"("studioProjectId", "status");

-- CreateIndex
CREATE INDEX "StudioMilestone_missionId_idx" ON "StudioMilestone"("missionId");

-- CreateIndex
CREATE INDEX "CritiqueSession_studioProjectId_status_idx" ON "CritiqueSession"("studioProjectId", "status");

-- CreateIndex
CREATE INDEX "CritiqueSession_missionId_idx" ON "CritiqueSession"("missionId");

-- CreateIndex
CREATE INDEX "Submission_courseVersionId_status_idx" ON "Submission"("courseVersionId", "status");

-- CreateIndex
CREATE INDEX "Submission_missionId_idx" ON "Submission"("missionId");

-- CreateIndex
CREATE INDEX "Submission_challengeId_idx" ON "Submission"("challengeId");

-- CreateIndex
CREATE INDEX "Submission_studentUserId_idx" ON "Submission"("studentUserId");

-- CreateIndex
CREATE INDEX "Reflection_submissionId_status_idx" ON "Reflection"("submissionId", "status");

-- CreateIndex
CREATE INDEX "Reflection_authorUserId_idx" ON "Reflection"("authorUserId");

-- CreateIndex
CREATE INDEX "PeerReview_submissionId_status_idx" ON "PeerReview"("submissionId", "status");

-- CreateIndex
CREATE INDEX "PeerReview_reviewerUserId_idx" ON "PeerReview"("reviewerUserId");

-- CreateIndex
CREATE INDEX "Notification_recipientUserId_status_idx" ON "Notification"("recipientUserId", "status");

-- CreateIndex
CREATE INDEX "Notification_recipientRole_status_idx" ON "Notification"("recipientRole", "status");

-- CreateIndex
CREATE INDEX "Notification_entityType_entityId_idx" ON "Notification"("entityType", "entityId");

-- AddForeignKey
ALTER TABLE "StudioProject" ADD CONSTRAINT "StudioProject_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioProjectCLOMapping" ADD CONSTRAINT "StudioProjectCLOMapping_studioProjectId_fkey" FOREIGN KEY ("studioProjectId") REFERENCES "StudioProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioProjectCLOMapping" ADD CONSTRAINT "StudioProjectCLOMapping_cloId_fkey" FOREIGN KEY ("cloId") REFERENCES "CLO"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioProjectPIMapping" ADD CONSTRAINT "StudioProjectPIMapping_studioProjectId_fkey" FOREIGN KEY ("studioProjectId") REFERENCES "StudioProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioProjectPIMapping" ADD CONSTRAINT "StudioProjectPIMapping_piId_fkey" FOREIGN KEY ("piId") REFERENCES "PI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Mission" ADD CONSTRAINT "Mission_studioProjectId_fkey" FOREIGN KEY ("studioProjectId") REFERENCES "StudioProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Challenge" ADD CONSTRAINT "Challenge_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeCLOMapping" ADD CONSTRAINT "ChallengeCLOMapping_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengeCLOMapping" ADD CONSTRAINT "ChallengeCLOMapping_cloId_fkey" FOREIGN KEY ("cloId") REFERENCES "CLO"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengePIMapping" ADD CONSTRAINT "ChallengePIMapping_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ChallengePIMapping" ADD CONSTRAINT "ChallengePIMapping_piId_fkey" FOREIGN KEY ("piId") REFERENCES "PI"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conundrum" ADD CONSTRAINT "Conundrum_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioMilestone" ADD CONSTRAINT "StudioMilestone_studioProjectId_fkey" FOREIGN KEY ("studioProjectId") REFERENCES "StudioProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StudioMilestone" ADD CONSTRAINT "StudioMilestone_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CritiqueSession" ADD CONSTRAINT "CritiqueSession_studioProjectId_fkey" FOREIGN KEY ("studioProjectId") REFERENCES "StudioProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CritiqueSession" ADD CONSTRAINT "CritiqueSession_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_courseVersionId_fkey" FOREIGN KEY ("courseVersionId") REFERENCES "CourseVersion"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_missionId_fkey" FOREIGN KEY ("missionId") REFERENCES "Mission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Submission" ADD CONSTRAINT "Submission_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "Challenge"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reflection" ADD CONSTRAINT "Reflection_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PeerReview" ADD CONSTRAINT "PeerReview_submissionId_fkey" FOREIGN KEY ("submissionId") REFERENCES "Submission"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
