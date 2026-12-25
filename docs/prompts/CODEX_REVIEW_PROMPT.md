# Codex Review Prompt

Review the current changes using:
1. AGENTS.md
2. docs/05_CODE_REVIEW_RULES.md
3. docs/01_DOMAIN_MODEL_OBE.md
4. docs/03_AI_POLICY.md

Focus on:
- OBE domain correctness
- data integrity
- permission checks
- test coverage
- migration safety
- AI policy compliance
- risk of turning the product into a generic LMS

Return:
1. Critical issues
2. Important issues
3. Minor issues
4. Missing tests
5. Suggested fixes
6. Whether the change is safe to merge