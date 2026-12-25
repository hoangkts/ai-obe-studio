import { describe, expect, it } from "vitest";
import { cosineSimilarity, EmbeddingService } from "../src/knowledge-base/embedding.service";

describe("Knowledge embedding service", () => {
  it("creates deterministic fallback embeddings without relying on Ollama in tests", async () => {
    process.env.AI_OBE_DISABLE_OLLAMA = "1";
    const service = new EmbeddingService();

    const first = await service.embed("climate data supports site design decisions");
    const second = await service.embed("climate data supports site design decisions");
    const unrelated = await service.embed("cafeteria menu payment schedule");

    expect(first.provider).toBe("deterministic");
    expect(first.embedding.length).toBe(32);
    expect(first.embedding).toEqual(second.embedding);
    expect(cosineSimilarity(first.embedding, second.embedding)).toBeCloseTo(1, 5);
    expect(cosineSimilarity(first.embedding, unrelated.embedding)).toBeLessThan(0.95);
  });
});
