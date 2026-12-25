# Architecture Decisions

## ADR-001: Start as a modular monolith

Decision:
The platform starts as a modular monolith, not microservices.

Reason:
- Faster development
- Easier local setup
- Easier transactions across OBE, evidence, and assessment
- Lower DevOps complexity
- Clear module boundaries allow later extraction

Consequence:
Each module must expose service interfaces and avoid leaking internal implementation details.

## ADR-002: PostgreSQL is the system of record

Decision:
Use PostgreSQL as the primary database.

Reason:
OBE data requires relational consistency:
- PLO
- PI
- CLO
- Mapping
- Rubric
- Assessment
- Evidence
- Attainment

## ADR-003: Object storage for files

Decision:
Use S3-compatible storage for submission files, portfolio assets, and evidence files.

Reason:
Files can become large and should not be stored in the database.

## ADR-004: AI service is isolated

Decision:
AI/RAG processing should be isolated as a separate module or service.

Reason:
- Different scaling profile
- Different dependencies
- Easier model routing
- Easier cost monitoring
- Easier replacement later

## ADR-005: Event-driven internal workflow

Decision:
Use internal domain events for important workflow transitions.

Examples:
- SubmissionCreated
- AIFeedbackGenerated
- RubricScoreUpdated
- EvidenceCreated
- AttainmentRecalculated
- PortfolioPublished

Reason:
This allows async processing and later microservice extraction.

## ADR-006: Operations hardening stays inside the modular monolith for pilot

Decision:
Phase 10 adds operational readiness, drill records, audit-retention preview, AI usage monitoring, background failure visibility, and pilot support workflow inside the NestJS modular monolith.

Reason:
- The pilot needs operational visibility before service extraction.
- PostgreSQL remains the system of record for audit and support workflow.
- Readiness checks can inspect existing OBE, evidence, AI, portfolio, and dashboard records without cross-service orchestration.

Consequence:
Operations APIs must avoid returning secret values. Background queue monitoring starts as MVP status visibility and can later integrate Redis/BullMQ when worker infrastructure is introduced.
