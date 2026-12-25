# Code Review Rules

## 1. Review priorities

Review in this order:
1. Domain correctness
2. Data integrity
3. Security and privacy
4. Backward compatibility
5. Tests
6. Performance
7. Maintainability
8. UI consistency

## 2. Domain correctness checklist

- Does the change preserve OBE hierarchy?
- Does it respect curriculum versioning?
- Does it preserve historical evidence?
- Does it avoid hard-coded PLO/CLO assumptions?
- Does it separate AI feedback from official feedback?
- Does it keep teacher authority over final grades?

## 3. Database checklist

- Is there a migration?
- Is the migration reversible or safe?
- Are foreign keys correct?
- Are indexes added for frequent queries?
- Are soft-delete/archive rules respected?
- Is historical accreditation data preserved?

## 4. API checklist

- Are DTOs validated?
- Are permissions checked?
- Are errors explicit?
- Are response shapes stable?
- Are sensitive fields hidden?

## 5. Frontend checklist

- Is the UI role-aware?
- Does it avoid exposing private student data?
- Does it clearly label AI-generated content?
- Does it handle loading, empty, and error states?
- Is the workflow consistent with OBE and studio learning?

## 6. Testing checklist

- Unit tests added?
- Integration tests added?
- Critical flow covered?
- Typecheck passes?
- Lint passes?