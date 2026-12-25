-- CreateEnum
CREATE TYPE "PortfolioVisibility" AS ENUM ('PRIVATE', 'INSTITUTION', 'MENTOR_EMPLOYER', 'PUBLIC');

-- CreateEnum
CREATE TYPE "PortfolioPublicationStatus" AS ENUM ('PUBLISHED', 'UNPUBLISHED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "Portfolio" (
    "id" TEXT NOT NULL,
    "studentUserId" TEXT NOT NULL,
    "programId" TEXT,
    "title" TEXT NOT NULL,
    "professionalSummary" TEXT,
    "visibility" "PortfolioVisibility" NOT NULL DEFAULT 'PRIVATE',
    "publishedAt" TIMESTAMP(3),
    "publicationConsentAt" TIMESTAMP(3),
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Portfolio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioProject" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "reflection" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortfolioProject_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioEvidenceLink" (
    "id" TEXT NOT NULL,
    "portfolioProjectId" TEXT NOT NULL,
    "evidenceId" TEXT NOT NULL,
    "rationale" TEXT,
    "position" INTEGER NOT NULL DEFAULT 1,
    "evidenceSnapshot" JSONB NOT NULL,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortfolioEvidenceLink_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioVisibilityPolicy" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "visibility" "PortfolioVisibility" NOT NULL DEFAULT 'PRIVATE',
    "studentConsentRequired" BOOLEAN NOT NULL DEFAULT true,
    "studentConsentedAt" TIMESTAMP(3),
    "institutionPolicyAllowed" BOOLEAN NOT NULL DEFAULT false,
    "institutionPolicyApprovedBy" TEXT,
    "policyNote" TEXT,
    "status" "AcademicRecordStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PortfolioVisibilityPolicy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PortfolioPublication" (
    "id" TEXT NOT NULL,
    "portfolioId" TEXT NOT NULL,
    "visibility" "PortfolioVisibility" NOT NULL,
    "status" "PortfolioPublicationStatus" NOT NULL DEFAULT 'PUBLISHED',
    "publishedByUserId" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "studentConsentedAt" TIMESTAMP(3),
    "institutionPolicyBasis" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PortfolioPublication_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Portfolio_studentUserId_status_idx" ON "Portfolio"("studentUserId", "status");

-- CreateIndex
CREATE INDEX "Portfolio_programId_status_idx" ON "Portfolio"("programId", "status");

-- CreateIndex
CREATE INDEX "Portfolio_visibility_status_idx" ON "Portfolio"("visibility", "status");

-- CreateIndex
CREATE INDEX "Portfolio_publishedAt_idx" ON "Portfolio"("publishedAt");

-- CreateIndex
CREATE INDEX "PortfolioProject_portfolioId_status_idx" ON "PortfolioProject"("portfolioId", "status");

-- CreateIndex
CREATE INDEX "PortfolioEvidenceLink_evidenceId_status_idx" ON "PortfolioEvidenceLink"("evidenceId", "status");

-- CreateIndex
CREATE INDEX "PortfolioEvidenceLink_portfolioProjectId_status_idx" ON "PortfolioEvidenceLink"("portfolioProjectId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioEvidenceLink_portfolioProjectId_evidenceId_key" ON "PortfolioEvidenceLink"("portfolioProjectId", "evidenceId");

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioVisibilityPolicy_portfolioId_key" ON "PortfolioVisibilityPolicy"("portfolioId");

-- CreateIndex
CREATE INDEX "PortfolioVisibilityPolicy_visibility_status_idx" ON "PortfolioVisibilityPolicy"("visibility", "status");

-- CreateIndex
CREATE INDEX "PortfolioVisibilityPolicy_institutionPolicyApprovedBy_idx" ON "PortfolioVisibilityPolicy"("institutionPolicyApprovedBy");

-- CreateIndex
CREATE INDEX "PortfolioPublication_portfolioId_status_idx" ON "PortfolioPublication"("portfolioId", "status");

-- CreateIndex
CREATE INDEX "PortfolioPublication_visibility_status_idx" ON "PortfolioPublication"("visibility", "status");

-- CreateIndex
CREATE INDEX "PortfolioPublication_publishedAt_idx" ON "PortfolioPublication"("publishedAt");

-- AddForeignKey
ALTER TABLE "Portfolio" ADD CONSTRAINT "Portfolio_programId_fkey" FOREIGN KEY ("programId") REFERENCES "Program"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioProject" ADD CONSTRAINT "PortfolioProject_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioEvidenceLink" ADD CONSTRAINT "PortfolioEvidenceLink_portfolioProjectId_fkey" FOREIGN KEY ("portfolioProjectId") REFERENCES "PortfolioProject"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioEvidenceLink" ADD CONSTRAINT "PortfolioEvidenceLink_evidenceId_fkey" FOREIGN KEY ("evidenceId") REFERENCES "Evidence"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioVisibilityPolicy" ADD CONSTRAINT "PortfolioVisibilityPolicy_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PortfolioPublication" ADD CONSTRAINT "PortfolioPublication_portfolioId_fkey" FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
