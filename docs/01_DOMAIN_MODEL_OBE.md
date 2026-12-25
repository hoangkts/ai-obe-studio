# Domain Model — OBE Core

## 1. Core hierarchy

Organization
→ Faculty
→ Department
→ Program
→ CurriculumVersion
→ PLO
→ PI
→ Course
→ CourseVersion
→ CLO
→ StudioProject
→ Mission
→ Challenge
→ Submission
→ Assessment
→ Rubric
→ Evidence
→ AttainmentRecord

## 2. Definitions

### Program
A degree program, for example Bachelor of Architecture.

### CurriculumVersion
A version of a program curriculum applied to a cohort or academic year.

Examples:
- Architecture Program 2025
- Architecture Program 2026

Curriculum versions must not overwrite each other.

### PLO
Program Learning Outcome. A high-level outcome students should achieve by graduation.

### PI
Performance Indicator. A measurable indicator that breaks down a PLO into observable performance.

### Course
A reusable academic course definition.

### CourseVersion
A version of a course syllabus, CLO set, rubric expectation, and mapping.

### CLO
Course Learning Outcome. A course-level learning outcome contributing to PLO and PI.

### StudioProject
A course-version-bound studio project. It frames a design or inquiry context and can map directly to CLO and PI.

### Mission
A learning arc inside a StudioProject. It organizes studio work into staged learning intent.

### Challenge
A concrete task or problem inside a Mission. A Challenge can carry conundrums and map to CLO and PI.

### Conundrum
A design or reasoning tension that students must address through evidence, critique, and reflection.

### Submission
A student artifact attached to a Mission, a Challenge, or both. Submissions are learning evidence candidates, not just file uploads.

### SubmissionFile
Object-storage metadata for a file attached to a Submission. The file binary lives outside PostgreSQL.

### Reflection
A student-authored learning artifact attached to a Submission.

### PeerReview
Peer critique attached to a Submission. It must remain separate from teacher feedback and official grading.

### AIUsageDeclaration
A student declaration of how AI was used for a submission. It is an academic integrity artifact, not evidence review and not grading.

### Assessment
A graded or reviewed academic activity.

### Rubric
A structured scoring guide.

### RubricScore
An official teacher-authored score for one submission and one rubric criterion. RubricScore is separate from peer review, teacher narrative feedback, and AI feedback.

### Evidence
A traceable artifact proving student learning.

Examples:
- submission file
- teacher feedback
- AI critique
- rubric score
- peer review
- presentation record
- portfolio project

Evidence stores the mapping snapshot that existed when it was created, so later curriculum, course, rubric, or challenge changes do not rewrite the historical evidence record.

### AIFeedback
AI-generated advisory critique or tutoring output. It must remain separate from teacher feedback, peer review, rubric score, and official assessment.

### AIUsageLog
An auditable log of AI task type, user, course context, prompt metadata, model, token usage, source documents, output type, and timestamp.

### KnowledgeSource
An institutional or course source that can be cited by AI tutor or retrieval responses. Phase 7 tracks ingestion status, chunk count, ingestion errors, and the last ingestion timestamp.

### KnowledgeChunk
A searchable section of a KnowledgeSource. Phase 7 stores embedding vectors plus provider/model/dimension metadata for retrieval ranking.

### EvidenceTagSuggestion
An AI-suggested link between an Evidence record and an outcome snapshot. It is advisory and remains pending, approved, or rejected until reviewed by an authorized human.

### EvidenceTag
An official approved evidence tag. An AI suggestion can create an official tag only after human approval; the tag records reviewer, approval timestamp, source, and status.

### Portfolio
A student-owned professional portfolio. It is private by default and can be published only with student consent or an authorized institution policy.

### PortfolioProject
A professional project inside a Portfolio. It contains description, reflection, ordering, and active evidence links.

### PortfolioEvidenceLink
A traceable link from a PortfolioProject to accepted academic Evidence. It stores an evidence snapshot so later evidence review or mapping changes do not rewrite the published portfolio trace.

### PortfolioVisibilityPolicy
The active visibility rule for a Portfolio. It records visibility, consent, and institution policy approval if used.

### PortfolioPublication
An auditable publication event for a Portfolio, including visibility, publisher, timestamp, consent, and institution policy basis.

### CQIAction
A continuous quality improvement action linked to a program, course version, attainment gap, or specific CLO/PI/PLO target.

CQI actions record root cause, planned action, owner, due date, status, and creation metadata. They are quality-management artifacts and must remain traceable for accreditation review.

### AccreditationExportRecord
An auditable export package snapshot for accreditation and quality assurance.

It stores the selected filters, evidence source metadata, outcome snapshots, attainment records, CQI actions, and audit logs used in the package. Export snapshots must not rewrite the original evidence or attainment records.

### OperationalDrillRecord
A record that an operational rehearsal or review was performed.

Examples:
- backup and restore rehearsal
- deployment smoke test
- security review
- privacy review
- data export rehearsal

Operational drills store status, performer, timestamps, summary, notes, and evidence URI. They support pilot readiness and should remain auditable.

### PilotSupportRequest
A support request created during pilot operation.

Students, teachers, and academic managers can report issues tied to a workflow or entity. Authorized support managers triage, assign, resolve, and archive requests.

### AttainmentRecord
A computed record showing the level of achievement for CLO, PI, or PLO.

### AttainmentRule
A course-version-scoped rule that selects target type and formula for calculating attainment.

### AttainmentCalculationRun
A stored calculation run that records who started the run, when it completed, and which AttainmentRecords were generated.

## 3. Mapping rules

- CLO can map to one or more PLOs.
- CLO can map to one or more PIs.
- RubricCriterion can map to CLO and/or PI.
- Assessment can map to CLO and/or PI.
- StudioProject can map to CLO and/or PI.
- Challenge can map to CLO and/or PI.
- Evidence must preserve its mapping at the time it was created.
- Mapping must be version-aware.

## 4. Attainment rules

The system must support configurable attainment formulas.

Initial supported formulas:
1. Weighted average
2. Final assessment only
3. Highest achieved level
4. Latest N attempts
5. Threshold pass/fail

Do not hard-code one formula globally.

## 5. Historical data rules

Do not hard-delete:
- PLO
- PI
- CLO
- CurriculumVersion
- CourseVersion
- Rubric
- Assessment
- StudioProject
- Mission
- Challenge
- Submission
- SubmissionFile
- Reflection
- PeerReview
- AIUsageDeclaration
- AIFeedback
- AIUsageLog
- KnowledgeSource
- KnowledgeChunk
- EvidenceTagSuggestion
- EvidenceTag
- Portfolio
- PortfolioProject
- PortfolioEvidenceLink
- PortfolioVisibilityPolicy
- PortfolioPublication
- CQIAction
- AccreditationExportRecord
- OperationalDrillRecord
- PilotSupportRequest
- RubricScore
- Evidence
- AttainmentRule
- AttainmentCalculationRun
- AttainmentRecord

Use:
- archived
- inactive
- superseded
- soft deleted

## 6. Architecture education example

PLO2: Analyze natural, social, climate, and urban context.

PI2.1: Collect and interpret site data.
PI2.2: Analyze sun, wind, noise, traffic, and landscape.
PI2.3: Identify design problems and opportunities.
PI2.4: Translate site analysis into design decisions.

CLO1: Analyze design brief, users, and site context.

CLO1 maps to:
- PLO2
- PI2.1
- PI2.2
- PI2.3
