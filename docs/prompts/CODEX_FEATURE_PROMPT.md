# Codex Feature Prompt Template

Task:
[Describe the feature here]

Before coding:
1. Read AGENTS.md.
2. Read relevant docs in /docs.
3. Identify affected modules.
4. Identify affected OBE entities.
5. Explain the implementation plan briefly.

Implementation rules:
1. Keep the change small and focused.
2. Do not rewrite unrelated code.
3. Preserve OBE versioning and evidence rules.
4. Add or update tests.
5. Add or update database migration if schema changes.
6. Update docs if domain behavior changes.

Acceptance criteria:
- [Criterion 1]
- [Criterion 2]
- [Criterion 3]

After coding:
1. Run lint.
2. Run typecheck.
3. Run relevant tests.
4. Review the diff.
5. Summarize changes, risks, and tests run.