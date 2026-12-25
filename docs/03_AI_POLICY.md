# AI Policy

## 1. AI role

AI is an assistant, not an academic authority.

AI may:
- Explain concepts
- Tutor students
- Critique drafts
- Suggest improvements
- Generate possible defense questions
- Suggest evidence tags
- Summarize feedback
- Recommend learning activities

AI must not:
- Make final grading decisions
- Replace teacher feedback
- Silently generate final student submissions
- Modify official scores
- Publish student portfolio without consent
- Hide uncertainty
- Claim unsupported facts from internal documents

## 2. AI feedback types

AI feedback must be stored as AI feedback, separate from:
- teacher feedback
- peer review
- mentor review
- official assessment

## 3. RAG behavior

When answering from institutional documents:
- cite source document
- cite section/page/chunk if available
- prefer course-specific documents when inside a course context
- say when the answer is not found in the knowledge base

## 4. Academic integrity

The system should support AI usage declaration.

Students may declare:
- No AI used
- AI used for brainstorming
- AI used for language refinement
- AI used for critique
- AI used for precedent search
- AI used for image/reference generation

## 5. Logging

AI usage logs should include:
- user
- course
- task type
- prompt metadata
- model
- token usage
- timestamp
- source documents used
- output type

## 6. Phase 6 implementation rules

The Phase 6 MVP stores:

- `AIFeedback` separately from teacher feedback, peer review, and official scores.
- `AIUsageLog` for critique, tutor, and retrieval tasks.
- `AIUsageDeclaration` as a student academic integrity artifact.
- `KnowledgeSource` and `KnowledgeChunk` for cited tutor/retrieval answers.

AI critique must create structured JSON with an advisory notice. It must not include grade or official score fields.

AI tutor responses must return citations when a knowledge-base source is found. If no source is found, the response must explicitly say so.

## 7. Phase 7 evidence tagging rules

AI may suggest evidence tags from existing evidence mapping snapshots, but those suggestions are not official academic records.

Phase 7 requires:

- retrieval responses to log source documents used;
- CourseVersion-scoped retrieval for course actors;
- AI tag suggestions to stay in `PENDING` status until reviewed;
- authorized human approval before an `EvidenceTag` is created;
- rejected suggestions to remain auditable instead of being deleted.
