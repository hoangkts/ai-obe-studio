import { AttainmentFormulaType } from "@prisma/client";

export type AttainmentAttempt = {
  normalizedScore: number;
  weight: number;
  createdAt: Date;
};

export type AttainmentFormulaInput = {
  formula: AttainmentFormulaType;
  attempts: AttainmentAttempt[];
  threshold: number;
  latestAttempts?: number | null;
};

export type AttainmentFormulaResult = {
  rawScore: number;
  normalizedScore: number;
  achieved: boolean;
  evidenceCount: number;
};

export function calculateAttainment(input: AttainmentFormulaInput): AttainmentFormulaResult {
  const attempts = input.attempts.filter((attempt) => Number.isFinite(attempt.normalizedScore));
  if (attempts.length === 0) {
    return { rawScore: 0, normalizedScore: 0, achieved: false, evidenceCount: 0 };
  }

  const rawScore = calculateRawScore(input.formula, attempts, input.latestAttempts);
  const normalizedScore =
    input.formula === AttainmentFormulaType.THRESHOLD_PASS_FAIL ? (rawScore >= input.threshold ? 100 : 0) : rawScore;

  return {
    rawScore: roundScore(rawScore),
    normalizedScore: roundScore(normalizedScore),
    achieved: rawScore >= input.threshold,
    evidenceCount: attempts.length
  };
}

function calculateRawScore(formula: AttainmentFormulaType, attempts: AttainmentAttempt[], latestAttempts?: number | null) {
  if (formula === AttainmentFormulaType.FINAL_ASSESSMENT_ONLY) {
    return sortLatest(attempts)[0]?.normalizedScore ?? 0;
  }

  if (formula === AttainmentFormulaType.HIGHEST_ACHIEVED_LEVEL) {
    return Math.max(...attempts.map((attempt) => attempt.normalizedScore));
  }

  if (formula === AttainmentFormulaType.LATEST_N_ATTEMPTS) {
    const take = Math.max(1, latestAttempts ?? 3);
    return weightedAverage(sortLatest(attempts).slice(0, take));
  }

  return weightedAverage(attempts);
}

function weightedAverage(attempts: AttainmentAttempt[]) {
  const totalWeight = attempts.reduce((total, attempt) => total + positiveWeight(attempt.weight), 0);
  if (totalWeight === 0) {
    return 0;
  }
  return attempts.reduce((total, attempt) => total + attempt.normalizedScore * positiveWeight(attempt.weight), 0) / totalWeight;
}

function positiveWeight(weight: number) {
  return weight > 0 ? weight : 1;
}

function sortLatest(attempts: AttainmentAttempt[]) {
  return [...attempts].sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
}

function roundScore(value: number) {
  return Math.round(value * 10000) / 10000;
}
