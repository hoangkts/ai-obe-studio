import { describe, expect, it } from "vitest";
import { citationPreviews, evidenceTagSuggestions, knowledgeSources } from "../lib/knowledge-data";

describe("knowledge base data", () => {
  it("shows ingestion metadata for registered sources", () => {
    expect(knowledgeSources.every((source) => source.ingestionStatus.length > 0)).toBe(true);
    expect(knowledgeSources.some((source) => source.chunkCount > 0)).toBe(true);
  });

  it("keeps retrieval previews tied to cited sources", () => {
    expect(citationPreviews.every((citation) => citation.source.length > 0 && citation.chunk.length > 0)).toBe(true);
  });

  it("keeps AI evidence tag suggestions under human review states", () => {
    expect(evidenceTagSuggestions.map((suggestion) => suggestion.status)).toEqual(
      expect.arrayContaining(["Pending", "Approved", "Rejected"])
    );
  });
});
