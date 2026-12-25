# Operations Runbook — AI-OBE Studio Platform

## 1. Purpose

Phase 10 prepares the modular monolith for pilot operations without adding premature infrastructure complexity.

The runbook covers:

- deployment smoke checks;
- backup and restore rehearsal;
- security and privacy review;
- AI usage monitoring;
- background failure visibility;
- audit retention preview;
- pilot support workflow.

## 2. Local Deployment Smoke

Start infrastructure:

```bash
docker compose -f infra/docker/docker-compose.yml up -d
```

Apply migrations and generate Prisma client:

```bash
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe?schema=public' npm run db:validate
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe?schema=public' npm run db:generate
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe?schema=public' npm run db:migrate
```

Run verification:

```bash
npm run typecheck
npm run lint
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe?schema=public' npm run test
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe?schema=public' npm run build
```

Smoke endpoints:

```bash
curl http://localhost:4001/api/health
curl -H 'x-aiobe-role: QA_ADMIN' \
  -H 'x-aiobe-user-id: local-qa' \
  -H 'x-aiobe-scope-type: ORGANIZATION' \
  -H 'x-aiobe-scope-id: local-org' \
  http://localhost:4001/api/operations/readiness
```

## 3. Backup and Restore Rehearsal

Create a backup:

```bash
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe?schema=public' \
BACKUP_DIR='./backups' \
bash infra/scripts/backup-postgres.sh
```

Restore only into a scratch database or disposable environment:

```bash
DATABASE_URL='postgresql://aiobe:aiobe@localhost:55432/aiobe_restore?schema=public' \
BACKUP_FILE='./backups/aiobe-YYYYMMDDTHHMMSSZ.dump' \
bash infra/scripts/restore-postgres.sh
```

After a rehearsal, record the drill:

```bash
curl -X POST http://localhost:4001/api/operations/drills \
  -H 'content-type: application/json' \
  -H 'x-aiobe-role: QA_ADMIN' \
  -H 'x-aiobe-user-id: local-qa' \
  -H 'x-aiobe-scope-type: ORGANIZATION' \
  -H 'x-aiobe-scope-id: local-org' \
  -d '{
    "drillType": "BACKUP_RESTORE",
    "status": "PASSED",
    "title": "Pilot backup restore rehearsal",
    "summary": "Backup restored into scratch database and smoke checks passed.",
    "evidenceUri": "ops://local/backup-restore"
  }'
```

## 4. Security and Privacy Review

Use:

- `GET /api/operations/security-review`
- `GET /api/operations/privacy-review`

These endpoints report status without returning secret values. Do not paste `DATABASE_URL`, API keys, object storage secrets, or model credentials into support tickets or audit notes.

## 5. AI Usage and Failure Monitoring

Use:

- `GET /api/operations/ai-usage-cost`
- `GET /api/operations/background-jobs`

The MVP reports request counts and token totals by task/model. It does not estimate currency cost because local Ollama, fallback logic, and future hosted models have different cost models.

Background monitoring exposes known failure states for knowledge ingestion, AI evidence tag review, and attainment runs. Queue infrastructure can be added later when BullMQ or another worker system is introduced.

## 6. Audit Retention

Use:

- `GET /api/operations/audit-retention/preview?retentionDays=365`

This endpoint is preview-only. Deleting audit logs requires a future reviewed maintenance workflow because audit logs may support accreditation, grade review, AI integrity review, and privacy investigation.

## 7. Pilot Support

Use:

- `GET /api/pilot-support-requests`
- `POST /api/pilot-support-requests`
- `PATCH /api/pilot-support-requests/:id`
- `POST /api/pilot-support-requests/:id/archive`

Students and teachers can create support requests. QA/Admin and authorized academic managers can triage, assign, resolve, and archive requests. Non-manager users can list only their own requests.
