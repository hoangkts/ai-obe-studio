# AI Service

This service is reserved for isolated AI/RAG processing. It should support AI Tutor, AI Critique, Evidence Tagging, Question Generation, Personalized Learning Coach, and RAG over institutional knowledge.

The first scaffold intentionally keeps AI service implementation minimal because OBE Core, mappings, evidence, and teacher-controlled assessment must be established before AI workflows become active.

Required AI behavior:

- AI feedback is advisory.
- AI must not assign official grades.
- AI feedback must be stored separately from teacher feedback.
- RAG answers must cite source metadata when available.
- AI usage must be auditable.
