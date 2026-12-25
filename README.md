# AI-OBE Studio Platform — Modular Full-Stack SaaS (NestJS + Next.js + Prisma)

[![NestJS](https://img.shields.io/badge/API-NestJS-E0234E?logo=nestjs)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Web-Next.js-black?logo=next.js)](https://nextjs.org/)
[![Prisma](https://img.shields.io/badge/ORM-Prisma%20%2B%20PostgreSQL-2D3748?logo=prisma)](https://www.prisma.io/)
[![Docker](https://img.shields.io/badge/Deploy-Docker%20Compose-2496ED?logo=docker)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

A production-structured **modular monolith SaaS platform** for outcome-based, studio-driven, AI-assisted education—featuring **10 phased PostgreSQL/Prisma migrations**, **RBAC & audit logging**, **rubric scoring & attainment engine**, **evidence bank**, **AI critique/tutor workflows**, and **MinIO S3-compatible storage**.

> **Screenshot Slot:** *Add 2–3 screenshots of the studio, rubric grading, and attainment dashboards here.*

## Architecture

```mermaid
flowchart TB
    Web["apps/web<br/>Next.js Role-Aware Dashboard"] <-->|"REST API + RBAC"| API["apps/api<br/>NestJS Modular Monolith"]
    API <--> Shared["packages/shared<br/>Domain Constants & Types"]
    API <--> PG[("PostgreSQL<br/>(Prisma — 10 Migrations)")]
    API <--> Redis[("Redis Cache")]
    API <--> S3[("MinIO / S3<br/>Evidence Bank")]
    API <--> AI["services/ai<br/>AI Critique & Tutor"]
```

AI-OBE Studio Platform is a higher-education platform for outcome-based, studio-driven, AI-assisted learning. This repository starts as a modular monolith with separate API, web, and shared domain packages.

## Current Implementation

- `apps/api`: NestJS API with health, OBE foundation, OBE Core CRUD, assessment/rubric workflows, studio learning workflows, evidence bank foundation, official rubric scoring, attainment calculation, AI critique/tutor foundation, portfolio, quality dashboard, accreditation export, operations hardening, audit logging, and permission guard foundation.
- `apps/web`: Next.js role-aware dashboard skeleton plus `/studio`, `/evidence`, `/attainment`, `/ai`, `/knowledge`, `/portfolio`, `/quality`, and `/operations` workspace previews.
- `packages/shared`: shared OBE domain constants and types.
- `apps/api/prisma`: PostgreSQL schema and migrations for OBE Core, assessment/rubric, studio learning, evidence bank, grading, attainment, AI assistance, portfolio, quality/accreditation, and operations workflows.
- `infra/docker`: local PostgreSQL, Redis, and S3-compatible storage on non-default ports.

## Install

```bash
npm install
```

## Local Infrastructure

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

Local service ports:

- PostgreSQL: `localhost:55432`
- Redis: `localhost:56379`
- MinIO API: `localhost:59000`
- MinIO console: `localhost:59001`

## Useful Commands

```bash
npm run dev:api
npm run dev:web
npm run typecheck
npm run lint
npm run test
npm run db:validate
npm run db:generate
npm run db:migrate
```

Operations runbook:

- `docs/08_OPERATIONS_RUNBOOK.md`
- `infra/scripts/backup-postgres.sh`
- `infra/scripts/restore-postgres.sh`

## Phase 1 API

OBE Core endpoints live under `/api/obe`:

- `/organizations`
- `/faculties`
- `/departments`
- `/programs`
- `/curriculum-versions`
- `/plos`
- `/pis`
- `/courses`
- `/course-versions`
- `/clos`
- `/mappings/clo-plo`
- `/mappings/clo-pi`

Each resource supports list, create, get, update, and archive where applicable. Archive endpoints use `POST /:id/archive` and set `status=ARCHIVED`; academic records are not hard-deleted through the API.

Until full authentication is implemented, protected endpoints use a development policy header foundation:

```bash
x-aiobe-role: PROGRAM_CHAIR
x-aiobe-user-id: local-user-id
x-aiobe-scope-type: PROGRAM
x-aiobe-scope-id: local-program-id
```

## Phase 2 API

Assessment and rubric endpoints:

- `/api/assessments`
- `/api/assessment-mappings/clo`
- `/api/assessment-mappings/pi`
- `/api/rubrics`
- `/api/rubric-criteria`
- `/api/rubric-levels`
- `/api/rubric-criterion-mappings/clo`
- `/api/rubric-criterion-mappings/pi`

Rubrics are editable until publication. `POST /api/rubrics/:id/publish` requires:

- the assessment is active
- outcome-contributing assessments map to CLO and/or PI
- every active rubric criterion maps to CLO and/or PI
- every active rubric criterion has at least one active level

Published rubrics are immutable. Create a new rubric version instead of modifying a published one.

## Phase 3 API

Studio learning endpoints:

- `/api/studio-projects`
- `/api/studio-project-mappings/clo`
- `/api/studio-project-mappings/pi`
- `/api/missions`
- `/api/challenges`
- `/api/challenge-mappings/clo`
- `/api/challenge-mappings/pi`
- `/api/conundrums`
- `/api/studio-milestones`
- `/api/critique-sessions`
- `/api/submissions`
- `/api/reflections`
- `/api/peer-reviews`
- `/api/notifications`

Studio projects belong to `CourseVersion` and can map to CLO/PI. Missions and challenges stay inside that project/version boundary. Student submissions, reflections, and peer reviews are first-class learning artifacts; peer critique is kept separate from teacher feedback and future official grading.

The web app exposes a first studio workspace at `/studio`.

## Phase 4 API

Submission, feedback, and evidence endpoints:

- `/api/submission-files`
- `/api/teacher-feedback`
- `/api/evidence`

Submission files store metadata only: provider, bucket, object key, size, MIME type, and checksum. Binary file content is expected to live outside PostgreSQL in object storage.

Evidence records can be generated from submissions, submission files, teacher feedback, peer reviews, and future rubric/AI feedback sources. Each evidence record stores an immutable mapping snapshot for CLO, PI, and PLO at creation time. Evidence can be reviewed or archived, but API endpoints do not hard-delete academic evidence.

The web app exposes a first QA/Admin evidence bank at `/evidence`.

## Phase 5 API

Official rubric grading and attainment endpoints:

- `/api/rubric-scores`
- `/api/attainment-rules`
- `/api/attainment-runs`
- `/api/attainment-records`

Teachers and studio instructors can record official rubric scores only against published rubric versions. A rubric score automatically generates `RUBRIC_SCORE` evidence with CLO, PI, and PLO outcome snapshots from active rubric mappings.

Attainment rules are course-version scoped and support five formulas:

- `WEIGHTED_AVERAGE`
- `FINAL_ASSESSMENT_ONLY`
- `HIGHEST_ACHIEVED_LEVEL`
- `LATEST_N_ATTEMPTS`
- `THRESHOLD_PASS_FAIL`

Authorized QA/Admin/Program Chair users can run calculations for CLO, PI, or PLO targets. Manual overrides require a reviewer user id, reason, timestamp, and audit log entry.

The web app exposes a first attainment dashboard at `/attainment`.

## Phase 6 API

AI assistance and knowledge endpoints:

- `/api/ai/critique`
- `/api/ai/tutor`
- `/api/ai/retrieve`
- `/api/knowledge-sources`
- `/api/knowledge-chunks`
- `/api/knowledge/retrieve`
- `/api/ai-usage-declarations`

AI critique creates `AIFeedback`, `AIUsageLog`, and `AI_FEEDBACK` evidence. It is always advisory and cannot create official rubric scores or teacher feedback.

AI tutor answers use the knowledge base when matching course sources are available. Responses include citations or explicitly report that no reliable source was found.

Students can declare AI use on submissions. Declarations are stored separately from submissions, feedback, evidence review, and grading.

The web app exposes a first AI assistance workspace at `/ai`.

## Phase 7 API

Knowledge ingestion and AI-assisted evidence tagging endpoints:

- `/api/knowledge-sources/:id/ingest`
- `/api/knowledge/retrieve`
- `/api/ai/evidence-tag-suggestions`
- `/api/evidence-tag-suggestions`
- `/api/evidence-tag-suggestions/:id/approve`
- `/api/evidence-tag-suggestions/:id/reject`
- `/api/evidence-tags`

Knowledge source ingestion chunks document text and stores embedding metadata for retrieval. Local development can use Ollama embeddings when available, with deterministic fallback for tests and offline development.

Retrieval is CourseVersion-scoped for course actors and logs source documents in `AIUsageLog`.

AI evidence tag suggestions are advisory records. They do not become official `EvidenceTag` records until an authorized human reviewer approves them.

The web app exposes a knowledge and tag review workspace at `/knowledge`.

## Phase 8 API

Portfolio endpoints:

- `/api/portfolios`
- `/api/portfolios/:id`
- `/api/portfolios/:id/visibility-policy`
- `/api/portfolios/:id/publish`
- `/api/published-portfolios/:id`
- `/api/portfolio-projects`
- `/api/portfolio-evidence-links`

Students can create private portfolios, add portfolio projects, and link only accepted academic evidence. Each portfolio evidence link stores an evidence snapshot so the professional portfolio remains traceable to the original OBE evidence record.

Publication is not public by default. Publishing requires student consent or an authorized institution policy basis, and `Portfolio.published` is written to the audit log.

The web app exposes a portfolio builder at `/portfolio`.

## Phase 9 API

Quality dashboard, CQI, audit, and accreditation export endpoints:

- `/api/dashboards/quality`
- `/api/dashboards/evidence-coverage`
- `/api/dashboards/audit-logs`
- `/api/cqi-actions`
- `/api/accreditation-exports`

Dashboards summarize course/program attainment, evidence review status, evidence coverage by CLO/PI/PLO, CQI actions, and export readiness. CQI actions can link to attainment records or specific outcome gaps and are archived instead of hard-deleted.

Accreditation exports create `AccreditationExportRecord` snapshots containing evidence source metadata, outcome snapshots, attainment records, CQI actions, and audit logs for exported academic-critical records.

The web app exposes the quality/CQI/accreditation workspace at `/quality`.

## Phase 10 API

Operations hardening endpoints:

- `/api/operations/readiness`
- `/api/operations/security-review`
- `/api/operations/privacy-review`
- `/api/operations/ai-usage-cost`
- `/api/operations/background-jobs`
- `/api/operations/audit-retention/preview`
- `/api/operations/drills`
- `/api/pilot-support-requests`

Operations endpoints expose readiness checks, security/privacy review status, AI usage token summaries, background failure states, preview-only audit retention, recorded operational drills, and pilot support requests.

The web app exposes the admin operations console at `/operations`.

The implementation starts with OBE Core. AI features must remain advisory and must not replace teacher judgment or official grading.


---

## License

Released under the [MIT License](LICENSE).

---

### Need a Production NestJS + Next.js SaaS MVP?

I build full-stack TypeScript web platforms (`Next.js`, `NestJS`, `Fastify`, `PostgreSQL`, `Prisma`, `Redis`, `MinIO/S3`, `Docker`)—including **self-hosted migrations from cloud AI stacks**.  
Connect via [GitHub (`@hoangkts`)](https://github.com/hoangkts).
