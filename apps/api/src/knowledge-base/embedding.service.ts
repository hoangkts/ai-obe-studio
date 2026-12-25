import { Injectable } from "@nestjs/common";

export type EmbeddingResult = {
  embedding: number[];
  provider: string;
  model: string;
};

const FALLBACK_DIMENSION = 32;
const DEFAULT_OLLAMA_BASE_URL = "http://localhost:11434";
const DEFAULT_OLLAMA_EMBEDDING_MODEL = "nomic-embed-text:latest";

@Injectable()
export class EmbeddingService {
  async embed(text: string): Promise<EmbeddingResult> {
    const normalized = text.trim();
    if (!normalized) {
      return this.fallbackEmbedding("");
    }

    if (this.shouldUseOllama()) {
      const ollamaEmbedding = await this.tryOllamaEmbedding(normalized);
      if (ollamaEmbedding) {
        return ollamaEmbedding;
      }
    }

    return this.fallbackEmbedding(normalized);
  }

  private shouldUseOllama() {
    if (process.env.AI_OBE_DISABLE_OLLAMA === "1") {
      return false;
    }
    if (process.env.NODE_ENV === "test" && process.env.AI_OBE_ENABLE_OLLAMA_IN_TEST !== "1") {
      return false;
    }
    return typeof fetch === "function";
  }

  private async tryOllamaEmbedding(text: string): Promise<EmbeddingResult | null> {
    const baseUrl = process.env.OLLAMA_BASE_URL ?? DEFAULT_OLLAMA_BASE_URL;
    const model = process.env.OLLAMA_EMBEDDING_MODEL ?? DEFAULT_OLLAMA_EMBEDDING_MODEL;

    try {
      const response = await fetch(`${baseUrl}/api/embeddings`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ model, prompt: text })
      });

      if (!response.ok) {
        return null;
      }

      const payload = (await response.json()) as { embedding?: unknown };
      if (!Array.isArray(payload.embedding)) {
        return null;
      }

      const embedding = payload.embedding.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
      if (embedding.length === 0) {
        return null;
      }

      return { embedding: normalizeVector(embedding), provider: "ollama", model };
    } catch {
      return null;
    }
  }

  private fallbackEmbedding(text: string): EmbeddingResult {
    const vector = new Array<number>(FALLBACK_DIMENSION).fill(0);
    tokenize(text).forEach((token) => {
      const hash = stableHash(token);
      const index = Math.abs(hash) % FALLBACK_DIMENSION;
      vector[index] = (vector[index] ?? 0) + (hash >= 0 ? 1 : -1);
    });

    return {
      embedding: normalizeVector(vector),
      provider: "deterministic",
      model: `hashing-${FALLBACK_DIMENSION}`
    };
  }
}

function tokenize(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((term) => term.length >= 2);
}

function stableHash(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash << 5) - hash + value.charCodeAt(index);
    hash |= 0;
  }
  return hash;
}

export function cosineSimilarity(first: number[], second: number[]) {
  const length = Math.min(first.length, second.length);
  if (length === 0) {
    return 0;
  }

  let dot = 0;
  let firstMagnitude = 0;
  let secondMagnitude = 0;
  for (let index = 0; index < length; index += 1) {
    const firstValue = first[index] ?? 0;
    const secondValue = second[index] ?? 0;
    dot += firstValue * secondValue;
    firstMagnitude += firstValue * firstValue;
    secondMagnitude += secondValue * secondValue;
  }

  if (firstMagnitude === 0 || secondMagnitude === 0) {
    return 0;
  }

  return dot / (Math.sqrt(firstMagnitude) * Math.sqrt(secondMagnitude));
}

function normalizeVector(vector: number[]) {
  const magnitude = Math.sqrt(vector.reduce((total, value) => total + value * value, 0));
  if (magnitude === 0) {
    return vector;
  }
  return vector.map((value) => value / magnitude);
}
