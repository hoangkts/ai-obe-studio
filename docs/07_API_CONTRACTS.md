# API Contracts — AI-OBE Studio Platform

## 1. Base URL

All Phase 1 OBE Core routes are under:

```text
/api/obe
```

## 2. Permission Headers

Protected endpoints require development policy headers:

```text
x-aiobe-role: PROGRAM_CHAIR
x-aiobe-user-id: local-user-id
x-aiobe-scope-type: PROGRAM
x-aiobe-scope-id: local-program-id
```

Read endpoints accept academic read roles. Write/archive endpoints require OBE management roles.

## 3. Resources

Phase 1 resources:

```text
GET    /organizations
POST   /organizations
GET    /organizations/:id
PATCH  /organizations/:id
POST   /organizations/:id/archive

GET    /faculties
POST   /faculties
GET    /faculties/:id
PATCH  /faculties/:id
POST   /faculties/:id/archive

GET    /departments
POST   /departments
GET    /departments/:id
PATCH  /departments/:id
POST   /departments/:id/archive

GET    /programs
POST   /programs
GET    /programs/:id
PATCH  /programs/:id
POST   /programs/:id/archive

GET    /curriculum-versions
POST   /curriculum-versions
GET    /curriculum-versions/:id
PATCH  /curriculum-versions/:id
POST   /curriculum-versions/:id/archive

GET    /plos
POST   /plos
GET    /plos/:id
PATCH  /plos/:id
POST   /plos/:id/archive

GET    /pis
POST   /pis
GET    /pis/:id
PATCH  /pis/:id
POST   /pis/:id/archive

GET    /courses
POST   /courses
GET    /courses/:id
PATCH  /courses/:id
POST   /courses/:id/archive

GET    /course-versions
POST   /course-versions
GET    /course-versions/:id
PATCH  /course-versions/:id
POST   /course-versions/:id/archive

GET    /clos
POST   /clos
GET    /clos/:id
PATCH  /clos/:id
POST   /clos/:id/archive
```

## 4. Mapping Routes

```text
GET    /mappings/clo-plo
POST   /mappings/clo-plo
PATCH  /mappings/clo-plo/:id
POST   /mappings/clo-plo/:id/archive

GET    /mappings/clo-pi
POST   /mappings/clo-pi
PATCH  /mappings/clo-pi/:id
POST   /mappings/clo-pi/:id/archive
```

Mapping creation validates that CLO, PLO, and PI belong to the same `CurriculumVersion`.

## 5. Query Filters

Initial list filters:

- `/faculties?organizationId=...`
- `/departments?facultyId=...`
- `/programs?departmentId=...`
- `/curriculum-versions?programId=...`
- `/plos?curriculumVersionId=...`
- `/pis?ploId=...`
- `/courses?organizationId=...`
- `/course-versions?curriculumVersionId=...&courseId=...`
- `/clos?courseVersionId=...`
- `/mappings/clo-plo?cloId=...&ploId=...`
- `/mappings/clo-pi?cloId=...&piId=...`

## 6. Response Shape

Controllers return explicit selected fields from Prisma queries. They do not expose password, token, or private AI-related fields.

Phase 1 responses include:

- `id`
- resource foreign keys
- resource display fields
- `status`
- `createdAt`
- `updatedAt`

## 7. Phase 2 Assessment Routes

```text
GET    /assessments
POST   /assessments
GET    /assessments/:id
PATCH  /assessments/:id
POST   /assessments/:id/archive

GET    /assessment-mappings/clo
POST   /assessment-mappings/clo
PATCH  /assessment-mappings/clo/:id
POST   /assessment-mappings/clo/:id/archive

GET    /assessment-mappings/pi
POST   /assessment-mappings/pi
PATCH  /assessment-mappings/pi/:id
POST   /assessment-mappings/pi/:id/archive
```

Assessment author roles:

- `TEACHER`
- `STUDIO_INSTRUCTOR`
- `PROGRAM_CHAIR`
- `FACULTY_ADMIN`
- `QA_ADMIN`
- `SYSTEM_ADMIN`

Assessment mappings are version-aware. The API rejects mappings outside the assessment's course/curriculum version.

## 8. Phase 2 Rubric Routes

```text
GET    /rubrics
POST   /rubrics
GET    /rubrics/:id
PATCH  /rubrics/:id
POST   /rubrics/:id/archive
POST   /rubrics/:id/publish

GET    /rubric-criteria
POST   /rubric-criteria
PATCH  /rubric-criteria/:id
POST   /rubric-criteria/:id/archive

GET    /rubric-levels
POST   /rubric-levels
PATCH  /rubric-levels/:id
POST   /rubric-levels/:id/archive

GET    /rubric-criterion-mappings/clo
POST   /rubric-criterion-mappings/clo
PATCH  /rubric-criterion-mappings/clo/:id
POST   /rubric-criterion-mappings/clo/:id/archive

GET    /rubric-criterion-mappings/pi
POST   /rubric-criterion-mappings/pi
PATCH  /rubric-criterion-mappings/pi/:id
POST   /rubric-criterion-mappings/pi/:id/archive
```

Rubric publication freezes the rubric version. Published rubrics cannot be edited through update, archive-child, or mapping mutation endpoints.

## 9. Phase 3 Studio Project Routes

```text
GET    /studio-projects
POST   /studio-projects
GET    /studio-projects/:id
PATCH  /studio-projects/:id
POST   /studio-projects/:id/archive

GET    /studio-project-mappings/clo
POST   /studio-project-mappings/clo
PATCH  /studio-project-mappings/clo/:id
POST   /studio-project-mappings/clo/:id/archive

GET    /studio-project-mappings/pi
POST   /studio-project-mappings/pi
PATCH  /studio-project-mappings/pi/:id
POST   /studio-project-mappings/pi/:id/archive
```

Studio project mappings are version-aware. The API rejects CLO mappings outside the same `CourseVersion` and PI mappings outside the same `CurriculumVersion`.

## 10. Phase 3 Mission, Challenge, and Critique Routes

```text
GET    /missions
POST   /missions
GET    /missions/:id
PATCH  /missions/:id
POST   /missions/:id/archive

GET    /challenges
POST   /challenges
GET    /challenges/:id
PATCH  /challenges/:id
POST   /challenges/:id/archive

GET    /challenge-mappings/clo
POST   /challenge-mappings/clo
PATCH  /challenge-mappings/clo/:id
POST   /challenge-mappings/clo/:id/archive

GET    /challenge-mappings/pi
POST   /challenge-mappings/pi
PATCH  /challenge-mappings/pi/:id
POST   /challenge-mappings/pi/:id/archive

GET    /conundrums
POST   /conundrums
GET    /conundrums/:id
PATCH  /conundrums/:id
POST   /conundrums/:id/archive

GET    /studio-milestones
POST   /studio-milestones
PATCH  /studio-milestones/:id
POST   /studio-milestones/:id/archive

GET    /critique-sessions
POST   /critique-sessions
GET    /critique-sessions/:id
PATCH  /critique-sessions/:id
POST   /critique-sessions/:id/archive
```

Challenge mappings follow the challenge's mission -> studio project -> course version chain. Milestones and critique sessions may optionally link to a mission, but that mission must belong to the selected studio project.

## 11. Phase 3 Submission, Reflection, Peer Review, and Notification Routes

```text
GET    /submissions
POST   /submissions
GET    /submissions/:id
PATCH  /submissions/:id
POST   /submissions/:id/archive

GET    /reflections
POST   /reflections
PATCH  /reflections/:id
POST   /reflections/:id/archive

GET    /peer-reviews
POST   /peer-reviews
PATCH  /peer-reviews/:id
POST   /peer-reviews/:id/archive

GET    /notifications
POST   /notifications
GET    /notifications/:id
PATCH  /notifications/:id
POST   /notifications/:id/read
POST   /notifications/:id/archive
```

Submissions must target a mission, a challenge, or both. If both are present, the challenge must belong to the selected mission. Student-created submissions use the actor user id from `x-aiobe-user-id`.

Reflections and peer reviews are separate from teacher feedback. Official feedback and grading remain future teacher-authority workflows.

## 12. Phase 3 Query Filters

Initial list filters:

- `/studio-projects?courseVersionId=...`
- `/studio-project-mappings/clo?studioProjectId=...&cloId=...`
- `/studio-project-mappings/pi?studioProjectId=...&piId=...`
- `/missions?studioProjectId=...`
- `/challenges?missionId=...`
- `/challenge-mappings/clo?challengeId=...&cloId=...`
- `/challenge-mappings/pi?challengeId=...&piId=...`
- `/conundrums?challengeId=...`
- `/studio-milestones?studioProjectId=...&missionId=...`
- `/critique-sessions?studioProjectId=...&missionId=...`
- `/submissions?courseVersionId=...&missionId=...&challengeId=...&studentUserId=...`
- `/reflections?submissionId=...&authorUserId=...`
- `/peer-reviews?submissionId=...&reviewerUserId=...`
- `/notifications?recipientUserId=...&recipientRole=...&status=...`

## 13. Phase 4 Submission File and Teacher Feedback Routes

```text
GET    /submission-files
POST   /submission-files
GET    /submission-files/:id
PATCH  /submission-files/:id
POST   /submission-files/:id/archive

GET    /teacher-feedback
POST   /teacher-feedback
GET    /teacher-feedback/:id
PATCH  /teacher-feedback/:id
POST   /teacher-feedback/:id/archive
```

`SubmissionFile` stores object metadata only. The API does not store binary file content in PostgreSQL.

Teacher feedback is stored separately from peer review, AI feedback, and future official grading records.

## 14. Phase 4 Evidence Routes

```text
GET    /evidence
POST   /evidence
GET    /evidence/:id
POST   /evidence/:id/review
POST   /evidence/:id/archive
```

Evidence source types:

- `SUBMISSION`
- `SUBMISSION_FILE`
- `TEACHER_FEEDBACK`
- `PEER_REVIEW`
- `RUBRIC_SCORE`
- `AI_FEEDBACK`

Evidence creation generates an immutable mapping snapshot from active studio/challenge/assessment mappings. The API rejects evidence creation if no CLO, PI, or PLO snapshot can be produced.

Evidence review statuses:

- `PENDING_REVIEW`
- `ACCEPTED`
- `REJECTED`
- `NEEDS_REVISION`
- `ARCHIVED`

Use `POST /evidence/:id/archive` for archive. Review endpoints cannot set `ARCHIVED` directly.

## 15. Phase 4 Query Filters

Initial evidence bank filters:

- `/evidence?programId=...`
- `/evidence?courseId=...`
- `/evidence?courseVersionId=...`
- `/evidence?studentUserId=...`
- `/evidence?assessmentId=...`
- `/evidence?cloId=...`
- `/evidence?piId=...`
- `/evidence?ploId=...`
- `/evidence?reviewStatus=...`
- `/evidence?dateFrom=...&dateTo=...`

## 16. Phase 5 Rubric Score Routes

```text
GET    /rubric-scores
POST   /rubric-scores
GET    /rubric-scores/:id
PATCH  /rubric-scores/:id
POST   /rubric-scores/:id/archive
```

Create body:

```json
{
  "submissionId": "...",
  "rubricId": "...",
  "criterionId": "...",
  "score": 3.2,
  "feedback": "Evidence is traceable to site conditions."
}
```

Official rubric scores require an academic grading role and a published rubric. Creating a score generates `RUBRIC_SCORE` evidence and outcome snapshots.

Initial list filters:

- `/rubric-scores?submissionId=...`
- `/rubric-scores?rubricId=...`
- `/rubric-scores?criterionId=...`
- `/rubric-scores?scoredByUserId=...`

## 17. Phase 5 Attainment Routes

```text
GET    /attainment-rules
POST   /attainment-rules
PATCH  /attainment-rules/:id
POST   /attainment-rules/:id/archive

GET    /attainment-runs
POST   /attainment-runs
GET    /attainment-runs/:id

GET    /attainment-records
POST   /attainment-records/:id/override
POST   /attainment-records/:id/archive
```

Rule create body:

```json
{
  "courseVersionId": "...",
  "targetType": "CLO",
  "formula": "WEIGHTED_AVERAGE",
  "threshold": 70,
  "latestAttempts": 3
}
```

Run create body:

```json
{
  "ruleId": "..."
}
```

Override body:

```json
{
  "normalizedScore": 75,
  "achieved": true,
  "overrideReason": "Reviewer adjusted the score after checking rubric score evidence."
}
```

Initial list filters:

- `/attainment-rules?courseVersionId=...&targetType=...`
- `/attainment-runs?courseVersionId=...&ruleId=...`
- `/attainment-records?runId=...`
- `/attainment-records?courseVersionId=...`
- `/attainment-records?studentUserId=...`
- `/attainment-records?targetType=...&targetId=...`

Manual overrides require authorized reviewer role, reviewer user id, non-empty reason, timestamp, and audit log.

## 18. Phase 6 AI Assistance Routes

```text
POST   /ai/critique
POST   /ai/tutor
POST   /ai/retrieve

GET    /knowledge-sources
POST   /knowledge-sources
POST   /knowledge-sources/:id/archive
POST   /knowledge-sources/:id/ingest

GET    /knowledge-chunks
POST   /knowledge-chunks
POST   /knowledge/retrieve

GET    /ai-usage-declarations
POST   /ai-usage-declarations
PATCH  /ai-usage-declarations/:id
POST   /ai-usage-declarations/:id/archive
```

AI critique body:

```json
{
  "submissionId": "...",
  "prompt": "Please critique my evidence trace.",
  "focus": "CLO1"
}
```

Critique returns structured advisory feedback and creates:

- `AIUsageLog`
- `AIFeedback`
- `AI_FEEDBACK` evidence

AI tutor body:

```json
{
  "courseVersionId": "...",
  "submissionId": "...",
  "question": "How should evidence connect climate data to design decisions?"
}
```

Tutor responses include citations when sources are found, or `noReliableSource=true` when no reliable knowledge-base source exists.

Knowledge source body:

```json
{
  "courseVersionId": "...",
  "title": "Studio evidence guide",
  "uri": "kb://studio/evidence-guide",
  "description": "Course guidance for evidence-backed site analysis."
}
```

Knowledge chunk body:

```json
{
  "knowledgeSourceId": "...",
  "sectionLabel": "Evidence trace",
  "content": "Site evidence should connect climate data and design decisions."
}
```

AI usage declaration body:

```json
{
  "submissionId": "...",
  "usageType": "CRITIQUE",
  "description": "Used AI critique to identify weak evidence links before final revision."
}
```

Students can only declare AI usage for their own submissions. AI critique and tutor routes must not accept or create official score fields.

## 19. Phase 7 Knowledge Ingestion and Evidence Tagging Routes

```text
POST   /knowledge-sources/:id/ingest
POST   /knowledge/retrieve
POST   /ai/evidence-tag-suggestions

GET    /evidence-tag-suggestions
POST   /evidence-tag-suggestions/:id/approve
POST   /evidence-tag-suggestions/:id/reject

GET    /evidence-tags
```

Knowledge ingestion body:

```json
{
  "content": "Document text to chunk and embed.",
  "chunkSize": 140
}
```

Ingestion archives previous active chunks for the source, creates active chunks, stores embedding metadata, and updates `ingestionStatus`, `chunkCount`, and `lastIngestedAt`.

Knowledge retrieval body:

```json
{
  "courseVersionId": "...",
  "query": "How should climate data connect to site design decisions?",
  "limit": 3
}
```

Retrieval returns `usageLogId`, `citations`, `noReliableSource`, and `message`. CourseVersion-scoped actors can retrieve only inside their CourseVersion scope.

AI evidence tag suggestion body:

```json
{
  "evidenceId": "..."
}
```

The response contains pending suggestions and `officialTagsCreated=0`. Official evidence tags are created only through:

```text
POST /evidence-tag-suggestions/:id/approve
```

Review body:

```json
{
  "reviewNote": "Human reviewer confirmed the tag."
}
```

Rejected suggestions stay auditable and do not create `EvidenceTag` records.

## 20. Phase 8 Portfolio Routes

```text
GET    /portfolios
POST   /portfolios
GET    /portfolios/:id
PATCH  /portfolios/:id
POST   /portfolios/:id/archive
POST   /portfolios/:id/visibility-policy
POST   /portfolios/:id/publish

GET    /published-portfolios/:id

POST   /portfolio-projects
PATCH  /portfolio-projects/:id
POST   /portfolio-projects/:id/archive

GET    /portfolio-evidence-links
POST   /portfolio-evidence-links
POST   /portfolio-evidence-links/:id/archive
```

Portfolio body:

```json
{
  "programId": "...",
  "title": "Studio portfolio",
  "professionalSummary": "Evidence-backed design portfolio."
}
```

Portfolio projects body:

```json
{
  "portfolioId": "...",
  "title": "Climate threshold project",
  "description": "Professional story from validated studio evidence.",
  "reflection": "What the student learned from the evidence.",
  "position": 1
}
```

Portfolio evidence link body:

```json
{
  "portfolioProjectId": "...",
  "evidenceId": "...",
  "rationale": "Why this evidence supports the professional project.",
  "position": 1
}
```

Evidence links require active `ACCEPTED` evidence belonging to the portfolio student. The link stores an evidence snapshot for traceability.

Visibility policy body:

```json
{
  "visibility": "MENTOR_EMPLOYER",
  "studentConsent": true,
  "policyNote": "Student consent recorded during portfolio review."
}
```

Publish body:

```json
{
  "visibility": "MENTOR_EMPLOYER",
  "studentConsent": true
}
```

Publishing requires at least one active evidence link and either student consent or an authorized institution policy basis. Publication writes `Portfolio.published` to audit logs.

## 21. Phase 9 Quality Dashboard and Accreditation Routes

```text
GET    /dashboards/quality
GET    /dashboards/evidence-coverage
GET    /dashboards/audit-logs

GET    /cqi-actions
POST   /cqi-actions
PATCH  /cqi-actions/:id
POST   /cqi-actions/:id/archive

GET    /accreditation-exports
POST   /accreditation-exports
GET    /accreditation-exports/:id
POST   /accreditation-exports/:id/archive
```

Dashboard filters:

```json
{
  "organizationId": "...",
  "programId": "...",
  "curriculumVersionId": "...",
  "cohort": "2026",
  "courseId": "...",
  "courseVersionId": "...",
  "cloId": "...",
  "piId": "...",
  "ploId": "...",
  "academicTerm": "2026-S1",
  "dateFrom": "2026-01-01T00:00:00.000Z",
  "dateTo": "2026-12-31T23:59:59.999Z"
}
```

CQI action body:

```json
{
  "programId": "...",
  "courseVersionId": "...",
  "attainmentRecordId": "...",
  "title": "Strengthen design-decision evidence",
  "rootCause": "Students collect site data but do not connect it to design decisions.",
  "plannedAction": "Add a critique checkpoint focused on evidence-to-decision traceability.",
  "ownerUserId": "program-chair-id",
  "dueAt": "2026-06-30T00:00:00.000Z"
}
```

CQI actions require a program, course version, or attainment record link. When linked to an attainment record, the action inherits the target outcome metadata for traceability.

Accreditation export body:

```json
{
  "title": "Architecture Studio 2026 accreditation package",
  "courseVersionId": "...",
  "academicTerm": "2026-S1"
}
```

Export creation stores a snapshot of matching evidence metadata, outcome snapshots, attainment records, CQI actions, and related audit logs. Export records can be archived, but the original academic evidence and attainment records are not modified.

## 22. Phase 10 Operations, Hardening, and Pilot Support Routes

```text
GET    /operations/readiness
GET    /operations/security-review
GET    /operations/privacy-review
GET    /operations/ai-usage-cost
GET    /operations/background-jobs
GET    /operations/audit-retention/preview

GET    /operations/drills
POST   /operations/drills
PATCH  /operations/drills/:id
POST   /operations/drills/:id/archive

GET    /pilot-support-requests
POST   /pilot-support-requests
PATCH  /pilot-support-requests/:id
POST   /pilot-support-requests/:id/archive
```

Operational readiness endpoints require QA/Admin or system-level operations roles and must not expose secret values.

Audit retention preview query:

```json
{
  "retentionDays": 365
}
```

The response is preview-only and sets `deletionAllowed=false`.

Operational drill body:

```json
{
  "drillType": "BACKUP_RESTORE",
  "status": "PASSED",
  "title": "Pilot backup restore rehearsal",
  "summary": "Backup restored into scratch database and smoke checks passed.",
  "evidenceUri": "ops://pilot/backup-restore"
}
```

Pilot support request body:

```json
{
  "title": "Portfolio evidence picker missing accepted evidence",
  "description": "Accepted evidence is not appearing in the portfolio picker.",
  "category": "portfolio",
  "priority": "HIGH",
  "entityType": "Portfolio",
  "entityId": "..."
}
```

Students and teachers can create support requests. Non-manager users can list only their own requests. Authorized academic managers can triage, assign, resolve, and archive pilot support records.
