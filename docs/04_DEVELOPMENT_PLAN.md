# Development Plan — AI-OBE Studio Platform

## 1. Planning Basis

This plan is based on:

- `agents.md`
- `apps/api/agents.md`
- `apps/web/agents.md`
- `services/ai/agents.md`
- `docs/00_PRODUCT_VISION.md`
- `docs/01_DOMAIN_MODEL_OBE.md`
- `docs/02_ARCHITECTURE_DECISIONS.md`
- `docs/03_AI_POLICY.md`
- `docs/05_CODE_REVIEW_RULES.md`

The repository now contains a production-shaped modular monolith scaffold with OBE Core, assessment/rubric, studio learning, evidence bank, grading, and attainment slices. The next development objective is to keep expanding vertical slices without losing the OBE domain model.

## 2. Non-Negotiable Product Direction

AI-OBE Studio Platform must not become a generic LMS, a chatbot-first product, or a simple file-submission system.

Every major feature must strengthen at least one product pillar:

1. OBE Core
2. Studio Learning
3. AI Assistance
4. Portfolio
5. Quality Dashboard / Accreditation

The first implementation priority is OBE Core because all later studio, evidence, portfolio, AI, and dashboard features depend on correct outcome mapping.

## 3. Delivery Principles

### 3.1 Domain correctness first

Domain correctness has higher priority than UI speed. Any shortcut that weakens curriculum versioning, evidence traceability, assessment mapping, or teacher authority should be rejected.

### 3.2 Version-aware academic records

The following concepts must be versioned or version-aware from the beginning:

- CurriculumVersion
- PLO
- PI
- CourseVersion
- CLO
- Rubric
- RubricCriterion
- Assessment
- Mapping
- Evidence
- AttainmentRecord

Historical records must not be overwritten when a curriculum, course syllabus, rubric, or mapping changes.

### 3.3 Soft deletion and archival

Academic-critical records must not be hard-deleted. Use `archived`, `inactive`, `superseded`, or `deletedAt` depending on the entity.

### 3.4 Teacher authority

AI feedback is advisory. Official grading, final academic decisions, and final attainment approval remain under teacher or authorized reviewer control.

### 3.5 Small reviewable increments

Development should proceed through small vertical slices. Each slice should include schema, service logic, API behavior, UI if needed, tests, and documentation updates when domain behavior changes.

## 4. Target Architecture

### 4.1 Repository layout

Recommended initial structure:

```text
AiOBE/
  apps/
    api/                 # NestJS modular monolith
    web/                 # Next.js frontend
  services/
    ai/                  # isolated AI/RAG service
  packages/
    shared/              # shared TypeScript types and constants, if needed
  docs/
  infra/
    docker/
    scripts/
```

`packages/shared` should be introduced only if duplicate DTO/type definitions begin to create real maintenance cost. API contracts should still be owned by the backend.

### 4.2 Backend architecture

Use NestJS with TypeScript as a modular monolith. PostgreSQL is the system of record. Prisma is the preferred ORM unless a future implementation standardizes another ORM.

Initial backend modules:

- AuthModule
- OrganizationModule
- ProgramModule
- OBEModule
- CurriculumModule
- CourseModule
- StudioModule
- ChallengeModule
- SubmissionModule
- RubricModule
- AssessmentModule
- EvidenceModule
- AttainmentModule
- AIModule
- KnowledgeBaseModule
- PortfolioModule
- DashboardModule
- NotificationModule
- AuditModule

Controllers should stay thin. Business rules belong in services. Persistence belongs behind repositories or a data access layer. Controllers must use DTOs and must not expose database entities directly.

### 4.3 Frontend architecture

Use React or Next.js with TypeScript, Tailwind CSS, and shadcn/ui. The UI must be role-aware:

- Student: studio missions, submissions, AI tutor, feedback, skill map, portfolio
- Teacher: course studio, rubric review, critique board, grading, class analytics
- Program Chair: PLO/CLO mapping, attainment dashboard, CQI workflow
- QA/Admin: evidence bank, accreditation exports, audit logs, permission oversight

The first screen after login should not feel like a generic LMS dashboard. It should surface outcomes, studio activity, evidence, and quality signals.

### 4.4 AI service architecture

AI/RAG processing should be isolated from the main backend. The first implementation may expose a small internal HTTP API. The AI service must support:

- AI Tutor
- AI Critique
- Evidence Tagging
- Question Generation
- Personalized Learning Coach
- RAG over institutional knowledge

The AI service must return structured outputs where possible and must never assign official grades.

### 4.5 Events and async workflows

Use internal domain events for workflow transitions:

- `SubmissionCreated`
- `AIFeedbackGenerated`
- `RubricScoreUpdated`
- `EvidenceCreated`
- `AttainmentRecalculated`
- `PortfolioPublished`

Start with in-process events if needed, then move selected workflows to Redis + BullMQ when background processing becomes necessary. Queue introduction should be tied to concrete needs such as file processing, AI critique generation, attainment recalculation, or accreditation export.

## 5. Core Data Model Plan

### 5.1 Identity and organization

Key entities:

- Organization
- Faculty
- Department
- Program
- User
- Role
- Membership

Important rules:

- The system must not hard-code one university, faculty, department, or program.
- A user may hold different roles in different scopes.
- Authorization must understand organization, faculty, department, program, course, and cohort context.

### 5.2 OBE hierarchy

Key entities:

- Program
- CurriculumVersion
- PLO
- PI
- Course
- CourseVersion
- CLO
- CLOMapping
- AssessmentMapping
- RubricCriterionMapping

Important rules:

- PLO belongs to a CurriculumVersion.
- PI belongs to a PLO.
- Course is reusable.
- CourseVersion captures syllabus, CLOs, rubric expectations, and mappings for a specific curriculum or academic period.
- CLO can map to one or more PLOs and one or more PIs.
- Mappings must be version-aware.

### 5.3 Studio learning

Key entities:

- StudioProject
- Mission
- Challenge
- Conundrum
- StudioMilestone
- CritiqueSession
- PeerReview
- Reflection

Important rules:

- Studio activities should connect to CLO, PI, or assessment mappings.
- Studio learning should produce evidence, not just task completion.
- Reflection and critique are first-class learning artifacts.

### 5.4 Assessment and rubric

Key entities:

- Assessment
- Rubric
- RubricCriterion
- RubricLevel
- RubricScore
- TeacherFeedback
- PeerFeedback
- MentorFeedback
- AIFeedback

Important rules:

- Any assessment contributing to outcomes must map to CLO and/or PI.
- RubricCriterion can map to CLO and/or PI.
- AI feedback must be stored separately from teacher feedback.
- Teacher feedback and official scores must remain authoritative.

### 5.5 Submission and evidence

Key entities:

- Submission
- SubmissionFile
- Evidence
- EvidenceSource
- EvidenceMappingSnapshot
- EvidenceReview
- EvidenceExportRecord

Important rules:

- Files are stored in object storage, metadata in PostgreSQL.
- Evidence must be traceable to submission, feedback, rubric score, author, timestamp, course, and outcome mapping.
- Evidence must preserve mapping snapshots from the time of creation.
- Evidence records must not be hard-deleted.

### 5.6 Attainment

Key entities:

- AttainmentRule
- AttainmentRecord
- AttainmentCalculationRun
- AttainmentOverride
- CQIAction

Initial formula support:

1. Weighted average
2. Final assessment only
3. Highest achieved level
4. Latest N attempts
5. Threshold pass/fail

Important rules:

- Do not hard-code one attainment formula globally.
- Store calculation inputs and calculation runs for auditability.
- Manual overrides require reason, reviewer, timestamp, and audit log.

### 5.7 Portfolio

Key entities:

- Portfolio
- PortfolioProject
- PortfolioEvidenceLink
- PortfolioVisibilityPolicy
- PortfolioPublication

Important rules:

- Portfolio is built from validated learning evidence.
- Portfolio visibility must be controlled by student consent or institution policy.
- Public access must not be the default.

### 5.8 Knowledge base and RAG

Key entities:

- KnowledgeSource
- KnowledgeDocument
- KnowledgeChunk
- EmbeddingRecord
- RetrievalLog
- AIUsageLog

Important rules:

- RAG must respect permissions.
- Answers from institutional documents should cite source metadata.
- If no reliable source is found, AI should say so.
- Source documents used by AI must be logged.

## 6. Recommended Development Phases

## Phase 0 — Product and Engineering Baseline

Goal: turn the current documentation skeleton into a runnable development workspace.

Scope:

- Create root package/workspace configuration.
- Bootstrap `apps/api` with NestJS and TypeScript.
- Bootstrap `apps/web` with Next.js and TypeScript.
- Decide whether `services/ai` starts as FastAPI or a minimal isolated Node service.
- Add local Docker Compose for PostgreSQL, Redis, and object storage emulator.
- Add lint, typecheck, test, and format scripts.
- Add README with local setup instructions.
- Add `.env.example` files.
- Add initial CI workflow if this becomes a git repository.

Acceptance criteria:

- `api` starts locally.
- `web` starts locally.
- Database connection works.
- Typecheck, lint, and basic tests run.
- README explains how to run the system.

Recommended tests:

- API health check test.
- Web smoke test.
- Typecheck and lint.

Risks:

- Over-building infrastructure before domain schema exists.
- Introducing unnecessary dependencies too early.

## Phase 1 — OBE Core Foundation

Goal: implement the academic hierarchy and version-aware outcome model.

Scope:

- Organization, Faculty, Department, Program.
- CurriculumVersion.
- PLO and PI.
- Course and CourseVersion.
- CLO.
- CLO to PLO/PI mapping.
- Archive/inactive/superseded status model.
- Audit logs for academic-critical changes.

Backend:

- `OrganizationModule`
- `ProgramModule`
- `OBEModule`
- `CurriculumModule`
- `CourseModule`
- `AuditModule`

Frontend:

- Program management screens.
- Curriculum version list/detail.
- PLO/PI editor.
- CourseVersion and CLO editor.
- Mapping matrix screen for CLO to PLO/PI.

Acceptance criteria:

- A Program Chair can create a program.
- A Program Chair can create a CurriculumVersion.
- A Program Chair can create PLOs and PIs.
- A Program Chair can create CourseVersions and CLOs.
- A Program Chair can map CLOs to PLOs/PIs.
- Archiving a PLO, PI, CLO, CourseVersion, or CurriculumVersion does not delete historical records.

Recommended tests:

- Unit tests for mapping rules.
- Integration tests for Program, CurriculumVersion, PLO, PI, CourseVersion, and CLO APIs.
- Permission tests for Program Chair vs Teacher vs Student.
- Migration/seed checks for required indexes and foreign keys.

## Phase 2 — Assessment, Rubric, and Mapping

Goal: make assessment activities outcome-aware and rubric-driven.

Scope:

- Assessment creation.
- Assessment to CLO/PI mapping.
- Rubric creation.
- RubricCriterion and RubricLevel.
- RubricCriterion to CLO/PI mapping.
- Rubric versioning or version-aware publication.

Backend:

- `AssessmentModule`
- `RubricModule`
- Extend `OBEModule` mapping services.
- Extend `AuditModule`.

Frontend:

- Assessment builder.
- Rubric builder.
- Rubric mapping view.
- Teacher preview of how an assessment contributes to outcomes.

Acceptance criteria:

- A Teacher can create an assessment inside a CourseVersion.
- A Teacher can attach a rubric.
- Each outcome-contributing assessment can be mapped to CLO and/or PI.
- Each rubric criterion can be mapped to CLO and/or PI.
- Published rubric versions used for grading are preserved historically.

Recommended tests:

- Unit tests for rubric publication/version behavior.
- Integration tests for assessment and rubric APIs.
- Permission tests for Teacher, Program Chair, and QA/Admin.
- Regression tests that prevent unmapped outcome-contributing assessments.

## Phase 3 — Studio Learning Workflow

Goal: implement studio-driven learning as the primary student experience.

Scope:

- StudioProject.
- Mission.
- Challenge.
- Conundrum.
- Milestones.
- Critique sessions.
- Reflection prompts.
- Peer review workflow.

Backend:

- `StudioModule`
- `ChallengeModule`
- `SubmissionModule` foundation
- `NotificationModule` foundation

Frontend:

- Student studio workspace.
- Teacher studio board.
- Mission/challenge detail pages.
- Critique and reflection UI.
- Peer review UI.

Acceptance criteria:

- A Teacher can create a StudioProject connected to CourseVersion and outcomes.
- A Student can view assigned missions and challenges.
- A Student can submit work to a mission or challenge.
- A Student can add reflection.
- A Teacher can organize critique sessions.
- Peer critique can be collected separately from teacher feedback.

Recommended tests:

- Unit tests for studio workflow status transitions.
- Integration tests for studio project and submission APIs.
- E2E test for creating a studio project, assigning a challenge, submitting work, and collecting critique.

Implementation status:

- Phase 3 backend modules, migration, and e2e coverage are implemented.
- A first `/studio` workspace view is implemented for mission/challenge/critique orientation.
- Future slices should replace static workspace data with role-scoped API data and add teacher board interactions.

## Phase 4 — Submission, Feedback, and Evidence Bank

Goal: create traceable evidence from student submissions and feedback.

Scope:

- Submission records.
- File metadata.
- Object storage integration.
- Teacher feedback.
- Peer feedback.
- Evidence generation.
- Evidence mapping snapshot.
- Evidence bank search/filter.
- Evidence review workflow.

Backend:

- `SubmissionModule`
- `EvidenceModule`
- Extend `AssessmentModule`
- Extend `AuditModule`

Frontend:

- Student submission page.
- Teacher review board.
- Evidence detail page.
- QA/Admin evidence bank.

Acceptance criteria:

- A Submission can include files and metadata.
- Files are stored outside the database.
- Evidence can be generated from submissions, rubric scores, and feedback.
- Evidence keeps mapping snapshots from creation time.
- Evidence can be archived but not hard-deleted.
- QA/Admin can search evidence by program, course, CLO, PI, PLO, student, assessment, and date range.

Recommended tests:

- Integration tests for upload metadata and object storage adapter.
- Unit tests for evidence mapping snapshots.
- Permission tests for evidence visibility.
- Regression tests proving evidence is not hard-deleted.

Implementation status:

- Phase 4 schema, migration, API modules, and e2e coverage are implemented.
- `SubmissionModule` now supports file metadata and teacher feedback.
- `EvidenceModule` generates mapping snapshots and supports QA/Admin search/review/archive.
- A first `/evidence` workspace view is implemented for evidence bank orientation.
- Future slices should add real object upload adapters, richer evidence detail pages, and official rubric score evidence from Phase 5 grading.

## Phase 5 — Rubric Grading and Attainment

Goal: calculate CLO, PI, and PLO attainment from mapped assessment evidence.

Scope:

- Rubric scoring.
- Official teacher grading workflow.
- AttainmentRule configuration.
- AttainmentRecord generation.
- AttainmentCalculationRun.
- Recalculation events.
- Manual review and override with audit reason.

Backend:

- `AssessmentModule`
- `RubricModule`
- `AttainmentModule`
- `AuditModule`

Frontend:

- Teacher grading UI.
- Class attainment dashboard.
- Program attainment dashboard.
- Calculation run history.
- Override/review UI for authorized users.

Acceptance criteria:

- A Teacher can score submissions using a rubric.
- Rubric scores generate evidence.
- Attainment records can be calculated for CLO, PI, and PLO.
- At least the initial five formula types are supported.
- Attainment calculations are auditable.
- Manual overrides require reviewer, reason, timestamp, and audit log.

Recommended tests:

- Unit tests for all attainment formulas.
- Integration tests for score to evidence to attainment workflow.
- E2E test for Grade by Rubric -> Generate Evidence -> Update Attainment.
- Permission tests for grading and overrides.

Implementation status:

- Phase 5 schema, migration, API modules, and tests are implemented.
- `GradingModule` records official `RubricScore` rows only for published rubric versions and generates `RUBRIC_SCORE` evidence snapshots.
- `AttainmentModule` supports course-version-scoped rules, calculation runs, CLO/PI/PLO attainment records, and audited manual overrides.
- A first `/attainment` workspace view is implemented for grading queues, calculation history, and override review orientation.
- Future slices should add richer per-student drilldowns, recalculation event dispatch, exports, and scope/ownership checks beyond the current role foundation.

## Phase 6 — AI Critique and AI Tutor

Goal: introduce AI assistance without weakening academic integrity.

Scope:

- AI usage logging.
- AI critique request/response.
- AI tutor question answering.
- Structured AI critique output.
- AI feedback stored separately from teacher feedback.
- Source references for RAG answers when available.
- Student AI usage declaration.

Backend:

- `AIModule`
- `KnowledgeBaseModule`
- Extend `SubmissionModule`
- Extend `EvidenceModule`
- Extend `AuditModule`

AI service:

- Critique endpoint.
- Tutor endpoint.
- RAG retrieval endpoint.
- Safety and policy guardrails.
- Source citation metadata.

Frontend:

- Student AI tutor panel.
- AI critique panel labeled as AI-generated.
- Teacher view of AI critique as advisory only.
- AI usage declaration UI in submissions.

Acceptance criteria:

- AI critique returns structured JSON.
- AI critique is clearly labeled as AI-generated.
- AI feedback cannot overwrite teacher feedback.
- AI cannot assign official grades.
- AI usage logs include user, course, task type, prompt metadata, model, token usage, timestamp, source documents, and output type.
- RAG answers cite sources or explicitly say when no reliable source is found.

Recommended tests:

- Unit tests for AI output validation.
- Integration tests for AI feedback persistence.
- Permission tests for knowledge source access.
- Regression tests proving AI cannot modify official score fields.

Implementation status:

- Phase 6 schema, migration, API modules, and tests are implemented.
- `AIModule` supports advisory critique, tutor answers, and retrieval logging.
- `KnowledgeBaseModule` supports source/chunk registration and simple course-aware retrieval.
- `SubmissionModule` supports student AI usage declarations.
- `EvidenceModule` supports `AI_FEEDBACK` evidence linked to `AIFeedback`.
- A first `/ai` workspace view is implemented for tutor answers, advisory critique, citations, and declarations.
- Future slices should add real model routing, retrieval quality ranking, source permissions beyond role foundation, and Phase 7 ingestion/vector indexing.

## Phase 7 — Knowledge Base and Evidence Tagging

Goal: support institutional documents, retrieval, and AI-assisted evidence tagging.

Scope:

- Knowledge source ingestion.
- Document chunking.
- Embedding storage with pgvector.
- Permission-scoped retrieval.
- Evidence tag suggestions.
- Human approval for AI-suggested tags.

Backend:

- `KnowledgeBaseModule`
- `AIModule`
- `EvidenceModule`

Frontend:

- Knowledge source admin.
- Ingestion status.
- Source citation view.
- Evidence tag suggestion/review UI.

Acceptance criteria:

- Authorized users can upload or register knowledge documents.
- Documents are chunked and indexed.
- Retrieval respects permissions.
- AI-suggested evidence tags require human confirmation before becoming official.
- Retrieval logs record source documents used.

Recommended tests:

- Unit tests for permission filtering in retrieval.
- Integration tests for ingestion metadata.
- AI service contract tests for source references.

Phase 7 implementation status:

- `KnowledgeBaseModule` supports source ingestion, chunking, embedding metadata, cosine retrieval, CourseVersion-scoped retrieval checks, and retrieval usage logs.
- `AIModule` supports advisory AI evidence tag suggestions from evidence outcome snapshots.
- `EvidenceModule` supports listing, approving, and rejecting AI-suggested tags; official `EvidenceTag` records are created only on human approval.
- A `/knowledge` workspace view is implemented for source status, citations, and tag review queues.
- The MVP stores vectors in PostgreSQL scalar arrays with deterministic test fallback; pgvector extension/index tuning remains a later performance hardening step.

## Phase 8 — Portfolio

Goal: help students turn validated learning evidence into professional output.

Scope:

- Portfolio.
- PortfolioProject.
- Evidence linking.
- Portfolio visibility policy.
- Publication workflow.
- Mentor/employer view if enabled by policy.

Backend:

- `PortfolioModule`
- Extend `EvidenceModule`
- Extend `AuditModule`

Frontend:

- Student portfolio builder.
- Evidence picker.
- Portfolio preview.
- Visibility controls.
- Published portfolio view.

Acceptance criteria:

- A Student can create a portfolio project from validated evidence.
- Portfolio evidence links keep traceability to the original academic evidence.
- Visibility is private by default.
- Publication requires student consent or institution policy.
- Portfolio publication is logged.

Recommended tests:

- Unit tests for visibility policy.
- Integration tests for portfolio evidence links.
- Permission tests for private/public access.
- E2E test for Student adds Evidence to Portfolio.

Phase 8 implementation status:

- `PortfolioModule` supports portfolios, projects, evidence links, visibility policy, publication, and published views.
- Portfolio records are private by default.
- Portfolio evidence links require accepted active evidence and store evidence snapshots for traceability.
- Publication requires student consent or an authorized institution policy basis and writes `Portfolio.published` audit logs.
- A `/portfolio` workspace view is implemented for portfolio projects, evidence picking, visibility controls, and published preview.

## Phase 9 — Quality Dashboard and Accreditation Export

Goal: give teachers, program chairs, QA teams, and accreditation reviewers reliable quality signals.

Scope:

- Course-level attainment dashboard.
- Program-level PLO/PI attainment dashboard.
- Evidence coverage dashboard.
- CQI action tracking.
- Accreditation evidence export.
- Audit log views.

Backend:

- `DashboardModule`
- `AttainmentModule`
- `EvidenceModule`
- `AuditModule`

Frontend:

- Teacher class analytics.
- Program Chair attainment dashboard.
- QA evidence bank dashboard.
- CQI action board.
- Accreditation export wizard.

Acceptance criteria:

- Dashboards can filter by organization, program, curriculum version, cohort, course, CLO, PI, PLO, and academic term.
- QA/Admin can export evidence packages.
- Exported packages preserve source metadata.
- CQI actions can be linked to attainment gaps.
- Dashboard queries have appropriate indexes.

Recommended tests:

- Integration tests for dashboard query APIs.
- Query performance checks with seeded data.
- Export package integrity tests.
- Permission tests for accreditation reviewer access.

Phase 9 implementation status:

- `DashboardModule` supports course/program quality summaries, evidence coverage, audit-log views, CQI actions, and accreditation export records.
- CQI actions can link to attainment records or explicit CLO/PI/PLO targets and are archived instead of hard-deleted.
- Accreditation exports store package snapshots with evidence metadata, outcome snapshots, attainment records, CQI actions, and related audit logs.
- A `/quality` workspace view is implemented for quality signals, evidence coverage, CQI action review, export readiness, and audit trail orientation.
- Future slices should add larger seeded performance checks, richer export file generation, and stricter ownership/scoping beyond the current role foundation.

## Phase 10 — Operations, Hardening, and Scale

Goal: prepare the platform for pilot and production rollout.

Scope:

- CI/CD.
- Observability.
- Backup and restore.
- Security review.
- Privacy review.
- Rate limits.
- Background job monitoring.
- Audit log retention.
- Data import/export tooling.
- Pilot support workflow.

Acceptance criteria:

- Deployment runbook exists.
- Backup and restore procedure is tested.
- Key flows are covered by E2E tests.
- Logs contain enough diagnostic context without leaking private data.
- AI cost and usage can be monitored.
- Failure states for AI, storage, and background jobs are visible to admins.

Recommended tests:

- E2E smoke tests.
- Backup restore rehearsal.
- Load test for dashboard and evidence search.
- Security regression checks for permissions.

Phase 10 implementation status:

- `OperationsModule` supports readiness checks, security/privacy review, AI usage token summaries, background failure visibility, and preview-only audit retention.
- `OperationalDrillRecord` stores backup/restore, deployment smoke, security, privacy, and export rehearsal records.
- `PilotSupportRequest` supports scoped pilot support creation, triage, assignment, resolution, and archive.
- A `/operations` admin console is implemented for readiness, runbook drills, AI usage, failure states, audit retention preview, and pilot support orientation.
- `docs/08_OPERATIONS_RUNBOOK.md` documents local deployment smoke, backup/restore rehearsal, security/privacy review, AI monitoring, audit retention, and support workflow.
- Future slices should add real CI configuration, hosted deployment runbooks, rate limiting at the edge/API gateway, and load testing with larger seeded datasets.

## 7. API Planning

### 7.1 API design rules

- Use DTO validation for every input.
- Do not expose database entities directly.
- Keep response shapes stable.
- Hide sensitive fields.
- Enforce authorization at controller or policy layer.
- Add audit logs for academic-critical changes.

### 7.2 Initial API groups

Suggested route groups:

```text
/auth
/organizations
/faculties
/departments
/programs
/curriculum-versions
/plos
/pis
/courses
/course-versions
/clos
/mappings
/assessments
/rubrics
/studios
/challenges
/submissions
/evidence
/attainment
/ai
/knowledge-base
/portfolios
/dashboards
/audit-logs
/operations
/pilot-support-requests
```

### 7.3 Authorization model

Initial roles:

- Student
- Teacher
- StudioInstructor
- ProgramChair
- FacultyAdmin
- QAAdmin
- AccreditationReviewer
- Mentor
- Employer
- SystemAdmin

Authorization should combine role, scope, and resource ownership. For example, a Teacher may grade submissions in assigned courses but should not edit program-level PLO definitions unless also granted Program Chair permissions.

## 8. Frontend Information Architecture

### 8.1 Student workspace

Primary sections:

- Studio
- Missions and Challenges
- Submissions
- Feedback
- AI Tutor
- Skill Map
- Portfolio

### 8.2 Teacher workspace

Primary sections:

- Course Studio
- Assessments
- Rubrics
- Review Board
- Critique Sessions
- Class Analytics

### 8.3 Program Chair workspace

Primary sections:

- Program
- Curriculum Versions
- PLO/PI Library
- Course and CLO Mapping
- Attainment Dashboard
- CQI Actions

### 8.4 QA/Admin workspace

Primary sections:

- Evidence Bank
- Accreditation Export
- Audit Logs
- Knowledge Sources
- User and Permission Oversight

## 9. Critical Workflow Map

### 9.1 OBE setup workflow

1. Create Organization.
2. Create Faculty.
3. Create Department.
4. Create Program.
5. Create CurriculumVersion.
6. Create PLOs.
7. Create PIs under PLOs.
8. Create Course.
9. Create CourseVersion.
10. Create CLOs.
11. Map CLOs to PLOs/PIs.

### 9.2 Studio learning workflow

1. Teacher creates StudioProject.
2. Teacher creates Mission or Challenge.
3. Mission maps to CourseVersion and outcomes.
4. Student submits work.
5. Student submits AI usage declaration.
6. Teacher, peer, mentor, or AI provides feedback.
7. Reflection is collected.

### 9.3 Evidence workflow

1. Submission is created.
2. Feedback and rubric scores are added.
3. Evidence is generated.
4. Evidence mapping snapshot is stored.
5. Evidence is reviewed or validated if required.
6. Evidence becomes available for attainment and portfolio.

### 9.4 Attainment workflow

1. RubricScore is updated.
2. `RubricScoreUpdated` event fires.
3. Evidence is created or refreshed.
4. `EvidenceCreated` event fires.
5. Attainment calculation runs.
6. AttainmentRecord is stored.
7. Program Chair reviews attainment gaps.
8. CQI action is created if needed.

### 9.5 Portfolio workflow

1. Student reviews validated evidence.
2. Student creates PortfolioProject.
3. Student links evidence.
4. Student writes reflection and professional description.
5. Student configures visibility.
6. Portfolio is published if policy allows.

### 9.6 AI critique workflow

1. Student or Teacher requests AI critique.
2. Backend sends role, course, assignment, CLO/PI/PLO, rubric, and submission metadata to AI service.
3. AI service returns structured advisory critique.
4. AI feedback is stored separately from official feedback.
5. AI usage log is stored.
6. Teacher may review AI feedback but AI never changes official scores.

## 10. Testing Strategy

### 10.1 Test layers

Required layers:

- Unit tests for domain services and formula logic.
- Integration tests for API endpoints.
- Permission tests for role/scope behavior.
- Migration or seed checks for database schema changes.
- E2E tests for critical workflows.

### 10.2 Critical E2E flows

Must cover:

- Create Program -> PLO -> PI -> Course -> CLO -> Mapping.
- Create Studio Project -> Assignment/Challenge -> Submission.
- Grade by Rubric -> Generate Evidence -> Update Attainment.
- Student adds Evidence to Portfolio.
- AI Critique creates advisory feedback without official grading.

### 10.3 Review priority

Review changes in this order:

1. Domain correctness
2. Data integrity
3. Security and privacy
4. Backward compatibility
5. Tests
6. Performance
7. Maintainability
8. UI consistency

## 11. Documentation Roadmap

Existing docs should remain the source of truth. Add or update documentation when a module, entity, workflow, AI behavior, database schema, or important review rule changes.

Recommended new docs:

- `docs/04_DEVELOPMENT_PLAN.md` — this plan.
- `docs/06_DATABASE_RULES.md` — detailed schema, migration, soft-delete, index, and audit rules.
- `docs/07_API_CONTRACTS.md` — route groups, DTO conventions, error shapes, and permission model.
- `docs/08_FRONTEND_UX_MAP.md` — role-aware screens and user journeys.
- `docs/09_RELEASE_AND_OPERATIONS.md` — deployment, backup, restore, observability, incident response.

## 12. Dependency Strategy

Preferred initial stack:

- Frontend: Next.js, TypeScript, Tailwind CSS, shadcn/ui
- Backend: NestJS, TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Queue: Redis + BullMQ
- File storage: S3-compatible object storage
- AI service: Python FastAPI or isolated Node service
- Vector search: pgvector first

Tradeoffs:

- NestJS adds structure and decorators, but strongly fits module boundaries and enterprise API patterns.
- Prisma improves schema readability and migrations, but complex reporting queries may require raw SQL.
- PostgreSQL keeps relational OBE consistency strong, but dashboard performance needs careful indexes and materialized views later.
- pgvector keeps early infrastructure simpler, but Qdrant may be better later for larger retrieval workloads.
- BullMQ adds Redis operational cost, so it should be introduced when async processing is needed.
- FastAPI is strong for Python AI tooling, but adds a second runtime. A Node AI service is simpler operationally but may be weaker for ML/RAG libraries.

No new production dependency should be added without documenting why it is needed, why existing tools are insufficient, tradeoffs, and deployment impact.

## 13. Pilot Milestones

### Milestone A — Runnable Skeleton

Outcome:

- Local API, web, database, and test scripts work.

Recommended duration:

- 1 sprint.

### Milestone B — OBE Core MVP

Outcome:

- Program, CurriculumVersion, PLO, PI, CourseVersion, CLO, and Mapping are usable.

Recommended duration:

- 2 to 3 sprints.

### Milestone C — Assessment and Evidence MVP

Outcome:

- Teachers can create assessments/rubrics, review submissions, and generate traceable evidence.

Recommended duration:

- 2 to 3 sprints.

### Milestone D — Attainment MVP

Outcome:

- System calculates CLO/PI/PLO attainment using configurable formulas.

Recommended duration:

- 2 sprints.

### Milestone E — Studio Learning Pilot

Outcome:

- Architecture studio course can run missions, challenges, submissions, critique, and reflections.

Recommended duration:

- 2 to 3 sprints.

### Milestone F — AI Advisory Pilot

Outcome:

- AI critique and tutor workflows are available with logging, citations, and teacher-authority safeguards.

Recommended duration:

- 2 sprints.

### Milestone G — Portfolio and QA Dashboard Pilot

Outcome:

- Students can build portfolios from evidence; QA/Admin can inspect evidence and export accreditation packages.

Recommended duration:

- 2 to 3 sprints.

## 14. First Implementation Backlog

Recommended first backlog, in order:

1. Bootstrap monorepo/workspace scripts.
2. Bootstrap NestJS API.
3. Bootstrap Next.js web.
4. Add Docker Compose for PostgreSQL.
5. Add Prisma schema and migration baseline.
6. Implement Organization, Faculty, Department, Program.
7. Implement CurriculumVersion.
8. Implement PLO and PI.
9. Implement Course and CourseVersion.
10. Implement CLO.
11. Implement CLO to PLO/PI mapping.
12. Add audit log foundation.
13. Add role/scope authorization foundation.
14. Add Program Chair UI for OBE setup.
15. Add critical OBE setup tests.

Do not start chatbot or generic course content features before this backlog is complete.

## 15. Key Risks and Mitigations

### Risk: product drifts into generic LMS

Mitigation:

- Make outcomes, mappings, evidence, and attainment visible in core workflows.
- Review every feature against the five pillars.

### Risk: historical accreditation data is lost

Mitigation:

- Version-aware schema from Phase 1.
- No hard delete for academic-critical records.
- Audit logs for academic-critical changes.

### Risk: AI weakens academic integrity

Mitigation:

- Store AI feedback separately.
- Label AI outputs clearly.
- Keep teacher authority over grades.
- Log AI usage and sources.

### Risk: dashboards become slow

Mitigation:

- Add indexes for frequent filters.
- Store attainment calculation runs.
- Consider materialized views after query patterns stabilize.

### Risk: authorization is too simple

Mitigation:

- Use role + scope + ownership checks from the start.
- Test permissions as part of every module.

## 16. Definition of Done

A feature is done only when:

- It preserves OBE domain correctness.
- It respects versioning and evidence traceability rules.
- It has DTO validation and permission checks.
- It has relevant unit, integration, and/or E2E tests.
- It has migrations for schema changes.
- It updates docs when domain behavior changes.
- It runs lint, typecheck, and relevant tests.
- It documents risks and follow-up work.
