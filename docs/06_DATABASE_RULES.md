# Database Rules — AI-OBE Studio Platform

## 1. System of Record

PostgreSQL is the system of record for OBE Core, assessment, evidence, attainment, portfolio, permissions, and audit logs.

The schema is managed with Prisma in:

- `apps/api/prisma/schema.prisma`
- `apps/api/prisma/migrations/20260429113532_phase1_obe_core/migration.sql`
- `apps/api/prisma/migrations/20260429115458_phase2_assessment_rubric/migration.sql`
- `apps/api/prisma/migrations/20260429122119_phase3_studio_learning/migration.sql`
- `apps/api/prisma/migrations/20260429124015_phase4_evidence_bank/migration.sql`

## 2. Phase 1 Academic Hierarchy

The initial relational hierarchy is:

```text
Organization
-> Faculty
-> Department
-> Program
-> CurriculumVersion
-> PLO
-> PI

Organization
-> Course
-> CourseVersion
-> CLO
```

`CourseVersion` belongs to a `CurriculumVersion`, which makes CLO mappings version-aware.

## 3. Mapping Rules

Phase 1 supports:

- `CLOPLOMapping`
- `CLOPIMapping`

The API must reject mappings when:

- the CLO and PLO do not belong to the same `CurriculumVersion`
- the CLO and PI do not belong to the same `CurriculumVersion`
- the CLO, PLO, or PI is not `ACTIVE`

Mappings have their own `status` field so they can be archived without hard deletion.

## 4. Soft Delete and Archive

Academic records are archived through API endpoints instead of hard-deleted.

Phase 1 archive behavior:

- `POST /api/obe/:resource/:id/archive`
- sets `status=ARCHIVED`
- writes an `AuditLog` entry

Hard deletion is reserved for controlled maintenance, test cleanup, or future data retention tooling.

## 5. Audit Logs

Academic-critical create, update, and archive operations write to `AuditLog`.

Each audit record stores:

- `actorUserId`
- `action`
- `entityType`
- `entityId`
- optional `metadata`
- `createdAt`

Until full authentication exists, `actorUserId` comes from `x-aiobe-user-id`.

## 6. Permission Foundation

Phase 1 uses a development policy guard that reads:

- `x-aiobe-role`
- `x-aiobe-user-id`
- `x-aiobe-scope-type`
- `x-aiobe-scope-id`

Management actions require one of:

- `PROGRAM_CHAIR`
- `FACULTY_ADMIN`
- `QA_ADMIN`
- `SYSTEM_ADMIN`

This is not a replacement for full authentication. It is the first policy boundary so OBE endpoints are not open by default.

## 7. Phase 2 Assessment and Rubric Tables

Phase 2 adds:

- `Assessment`
- `AssessmentCLOMapping`
- `AssessmentPIMapping`
- `Rubric`
- `RubricCriterion`
- `RubricLevel`
- `RubricCriterionCLOMapping`
- `RubricCriterionPIMapping`

Assessment belongs to `CourseVersion`. This keeps assessment mappings version-aware.

Rubric belongs to `Assessment` and has:

- `versionLabel`
- `publishedAt`
- `status`

Published rubrics are treated as immutable snapshots. If an official rubric must change after publication, create a new rubric version.

## 8. Phase 2 Mapping Rules

The API must reject:

- assessment-CLO mappings where the assessment and CLO do not share the same `CourseVersion`
- assessment-PI mappings where the assessment and PI do not share the same `CurriculumVersion`
- rubric criterion-CLO mappings where the criterion assessment and CLO do not share the same `CourseVersion`
- rubric criterion-PI mappings where the criterion assessment and PI do not share the same `CurriculumVersion`

Rubric publication requires:

- at least one active criterion
- each active criterion has at least one active level
- each active criterion maps to CLO and/or PI
- if the assessment contributes to outcomes, the assessment maps to CLO and/or PI

These checks protect OBE domain correctness before grading and evidence generation are implemented.

## 9. Phase 3 Studio Learning Tables

Phase 3 adds:

- `StudioProject`
- `StudioProjectCLOMapping`
- `StudioProjectPIMapping`
- `Mission`
- `Challenge`
- `ChallengeCLOMapping`
- `ChallengePIMapping`
- `Conundrum`
- `StudioMilestone`
- `CritiqueSession`
- `Submission`
- `Reflection`
- `PeerReview`
- `Notification`

`StudioProject` belongs to `CourseVersion`. This keeps studio work version-aware from the start.

`Mission` belongs to `StudioProject`. `Challenge` belongs to `Mission`. `Submission` belongs to `CourseVersion` and targets a `Mission`, a `Challenge`, or both.

## 10. Phase 3 Mapping and Artifact Rules

The API must reject:

- studio project-CLO mappings where the project and CLO do not share the same `CourseVersion`
- studio project-PI mappings where the project and PI do not share the same `CurriculumVersion`
- challenge-CLO mappings where the challenge's studio project and CLO do not share the same `CourseVersion`
- challenge-PI mappings where the challenge's studio project and PI do not share the same `CurriculumVersion`
- milestone or critique session links to missions outside the selected `StudioProject`
- submissions whose mission/challenge does not belong to the selected `CourseVersion`

Reflections and peer reviews are stored as separate artifacts under `Submission`. They must not be mixed with future teacher feedback or official scores.

## 11. Phase 3 Permissions

Studio read roles include students, teachers, studio instructors, mentors, academic managers, QA, accreditation reviewers, and system admins.

Studio author roles can create projects, missions, challenges, conundrums, milestones, critique sessions, and mappings:

- `TEACHER`
- `STUDIO_INSTRUCTOR`
- `PROGRAM_CHAIR`
- `FACULTY_ADMIN`
- `QA_ADMIN`
- `SYSTEM_ADMIN`

Studio participant roles can create submissions, reflections, and peer reviews:

- `STUDENT`
- `TEACHER`
- `STUDIO_INSTRUCTOR`
- `MENTOR`
- `PROGRAM_CHAIR`
- `SYSTEM_ADMIN`

## 12. Phase 4 Submission Files, Feedback, and Evidence Tables

Phase 4 adds:

- `SubmissionFile`
- `TeacherFeedback`
- `Evidence`
- `EvidenceOutcomeSnapshot`

`SubmissionFile` stores object metadata only. Binary content must remain outside PostgreSQL in object storage. The database stores:

- storage provider
- bucket
- object key
- file name
- MIME type
- size
- checksum

`TeacherFeedback` is separate from `PeerReview`, AI feedback, and future official grading. This preserves teacher authority and keeps feedback provenance clear.

`Evidence` stores:

- source type
- source record links
- program/course/course-version/student search fields
- optional assessment link
- review status
- `mappingSnapshot` JSON frozen at creation time

`EvidenceOutcomeSnapshot` stores searchable CLO, PI, and PLO snapshot rows for the same evidence record.

## 13. Phase 4 Evidence Rules

Evidence generation must:

- resolve the source submission/file/feedback record
- reject archived submissions or archived source artifacts
- validate optional assessment belongs to the same `CourseVersion`
- copy active studio, challenge, assessment, CLO, PI, and PLO mappings into snapshot rows
- reject evidence creation when no active mapping snapshot can be generated

Evidence can be archived through API endpoints, but not hard-deleted through normal product flows.

QA/Admin evidence bank search supports program, course, course version, CLO, PI, PLO, student, assessment, review status, and date range filters.

## 14. Phase 5 Grading and Attainment Tables

Phase 5 adds:

- `RubricScore`
- `AttainmentRule`
- `AttainmentCalculationRun`
- `AttainmentRecord`

`RubricScore` belongs to a `Submission`, `Rubric`, and `RubricCriterion`. The database enforces one active scoring row shape per submission and criterion through a unique submission/criterion pair. Official scoring is preserved as an academic record and must not be hard-deleted through product APIs.

`AttainmentRule` belongs to `CourseVersion` and stores:

- target type: `CLO`, `PI`, or `PLO`
- formula type
- threshold
- optional latest attempt count

`AttainmentCalculationRun` stores the course version, rule, run status, actor user id, completion timestamp, and generated records.

`AttainmentRecord` stores student, target type/id/code/title, formula, raw score, normalized score, achieved flag, evidence count, and manual override review metadata.

## 15. Phase 5 Formula and Evidence Rules

Initial formula types:

- `WEIGHTED_AVERAGE`
- `FINAL_ASSESSMENT_ONLY`
- `HIGHEST_ACHIEVED_LEVEL`
- `LATEST_N_ATTEMPTS`
- `THRESHOLD_PASS_FAIL`

Rubric scoring must:

- require a published active rubric
- require the rubric assessment and submission to belong to the same `CourseVersion`
- require the criterion to belong to the rubric
- reject scores above the criterion `maxScore`
- generate `RUBRIC_SCORE` evidence with CLO, PI, and PLO snapshots from active rubric mappings

Attainment calculation must:

- read active `RUBRIC_SCORE` evidence only
- calculate records by student and target outcome
- preserve calculation runs as auditable history
- require reviewer user id, reason, timestamp, and audit log for manual overrides

Phase 5 migration:

- `20260429125818_phase5_grading_attainment`

## 16. Phase 6 AI Assistance Tables

Phase 6 adds:

- `AIFeedback`
- `AIUsageLog`
- `AIUsageDeclaration`
- `KnowledgeSource`
- `KnowledgeChunk`

`AIFeedback` belongs to a `Submission` and an `AIUsageLog`. It stores advisory notice, summary, structured JSON response, requester, type, and status. It is separate from `TeacherFeedback`, `PeerReview`, and `RubricScore`.

`AIUsageLog` stores user id, course version, optional submission, task type, prompt metadata, model, token counts, source documents, output type, and timestamp.

`AIUsageDeclaration` belongs to a submission and stores the student's declared AI use type and description. A submission can have one active declaration row per usage type.

`KnowledgeSource` optionally belongs to `CourseVersion`. `KnowledgeChunk` belongs to `KnowledgeSource`. Phase 6 uses simple text retrieval; Phase 7 can add ingestion and vector search.

`Evidence` can now link to `AIFeedback` through `aiFeedbackId` when `sourceType=AI_FEEDBACK`.

## 17. Phase 6 AI Integrity Rules

AI critique must:

- produce structured JSON
- include an advisory notice
- create `AIUsageLog`
- store output as `AIFeedback`
- generate `AI_FEEDBACK` evidence when active outcome snapshots can be produced
- never create teacher feedback, rubric score, official score, or attainment override

AI tutor and retrieval must:

- log usage
- cite source documents when a knowledge-base match exists
- explicitly report no reliable source when no match exists

Phase 6 migration:

- `20260429132015_phase6_ai_critique_tutor`

## 18. Phase 7 Knowledge Ingestion and Evidence Tag Tables

Phase 7 adds:

- `KnowledgeIngestionStatus`
- `EvidenceTagSuggestionStatus`
- `EvidenceTagSource`
- `EvidenceTagSuggestion`
- `EvidenceTag`

`KnowledgeSource` now stores ingestion status, chunk count, last ingestion time, and ingestion error text. `KnowledgeChunk` now stores embedding vectors and embedding provider/model/dimension metadata.

`EvidenceTagSuggestion` belongs to `Evidence` and optionally to the `AIUsageLog` that generated it. It stores the suggested outcome, confidence, rationale, status, reviewer, review timestamp, and review note.

`EvidenceTag` belongs to `Evidence` and can reference one approved suggestion. It is the official tag record and stores source, approver, approval timestamp, and status.

AI-suggested tags must not become official tags until an authorized reviewer approves them.

Phase 7 migration:

- `20260429134005_phase7_knowledge_ingestion_tags`

## 19. Phase 8 Portfolio Tables

Phase 8 adds:

- `PortfolioVisibility`
- `PortfolioPublicationStatus`
- `Portfolio`
- `PortfolioProject`
- `PortfolioEvidenceLink`
- `PortfolioVisibilityPolicy`
- `PortfolioPublication`

`Portfolio` belongs to a student user id and may belong to a `Program`. It is private by default and stores visibility, publication timestamp, and consent timestamp.

`PortfolioProject` belongs to `Portfolio` and stores professional description, reflection, ordering, and status.

`PortfolioEvidenceLink` belongs to `PortfolioProject` and `Evidence`. Links must point to accepted active evidence and store an immutable evidence snapshot for portfolio traceability.

`PortfolioVisibilityPolicy` stores the current visibility, student consent, and any institution policy approval.

`PortfolioPublication` stores publication events, including visibility, publisher, publication timestamp, consent, and institution policy basis.

Phase 8 migration:

- `20260429140219_phase8_portfolio`

## 20. Phase 9 Quality Dashboard and Accreditation Tables

Phase 9 adds:

- `CQIActionStatus`
- `AccreditationExportStatus`
- `CQIAction`
- `AccreditationExportRecord`

`CQIAction` stores continuous quality improvement work linked to a `Program`, `CourseVersion`, optional `AttainmentRecord`, or explicit CLO/PI/PLO target. It records root cause, planned action, owner, due date, completion timestamp, status, and creator. CQI actions are archived through status changes and are not hard-deleted through product APIs.

`AccreditationExportRecord` stores an export package snapshot with:

- filter metadata for organization, program, curriculum version, cohort, course, course version, term, outcome, and date range;
- evidence source metadata and outcome snapshots;
- attainment records;
- CQI actions;
- related audit logs;
- package counts for evidence, attainment, CQI, and audit records.

Dashboard and export queries add indexes around program, curriculum version, course, course version, target outcome, owner, status, and created date.

Phase 9 migration:

- `20260429142349_phase9_quality_dashboard`

## 21. Phase 10 Operations and Pilot Support Tables

Phase 10 adds:

- `OperationalDrillType`
- `OperationalDrillStatus`
- `PilotSupportPriority`
- `PilotSupportStatus`
- `OperationalDrillRecord`
- `PilotSupportRequest`

`OperationalDrillRecord` stores rehearsals and reviews for backup/restore, deployment smoke, security review, privacy review, and data export rehearsal. Drill records keep performer, status, timestamps, notes, and evidence URI.

`PilotSupportRequest` stores pilot support workflow records with reporter, category, priority, status, optional owner, optional entity link, resolution note, and resolved timestamp.

Normal product flows archive operations and support records through status changes instead of hard-deleting them.

Phase 10 migration:

- `20260429143636_phase10_operations_hardening`
