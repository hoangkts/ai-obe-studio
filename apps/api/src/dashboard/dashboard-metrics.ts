export type DashboardAttainmentInput = {
  targetType: string;
  normalizedScore: number;
  achieved: boolean;
  evidenceCount: number;
};

export type DashboardAttainmentSummary = {
  targetType: string;
  recordCount: number;
  achievedCount: number;
  achievedRate: number;
  averageScore: number;
  evidenceCount: number;
};

export type ExpectedOutcomeInput = {
  outcomeType: string;
  outcomeId: string;
  code: string;
  title: string;
};

export type EvidenceCoverageInput = {
  outcomeType: string;
  outcomeId: string;
  reviewStatus: string;
};

export type EvidenceCoverageSummary = ExpectedOutcomeInput & {
  evidenceCount: number;
  acceptedEvidenceCount: number;
  coverageStatus: "COVERED" | "NEEDS_REVIEW" | "NO_EVIDENCE";
};

export function summarizeAttainment(records: DashboardAttainmentInput[]): DashboardAttainmentSummary[] {
  const grouped = new Map<string, DashboardAttainmentInput[]>();
  for (const record of records) {
    grouped.set(record.targetType, [...(grouped.get(record.targetType) ?? []), record]);
  }

  return [...grouped.entries()]
    .map(([targetType, values]) => {
      const achievedCount = values.filter((record) => record.achieved).length;
      const scoreSum = values.reduce((sum, record) => sum + record.normalizedScore, 0);
      return {
        targetType,
        recordCount: values.length,
        achievedCount,
        achievedRate: roundMetric((achievedCount / values.length) * 100),
        averageScore: roundMetric(scoreSum / values.length),
        evidenceCount: values.reduce((sum, record) => sum + record.evidenceCount, 0)
      };
    })
    .sort((left, right) => left.targetType.localeCompare(right.targetType));
}

export function buildEvidenceCoverage(
  expectedOutcomes: ExpectedOutcomeInput[],
  snapshots: EvidenceCoverageInput[]
): EvidenceCoverageSummary[] {
  return expectedOutcomes
    .map((outcome) => {
      const matches = snapshots.filter(
        (snapshot) => snapshot.outcomeType === outcome.outcomeType && snapshot.outcomeId === outcome.outcomeId
      );
      const acceptedEvidenceCount = matches.filter((snapshot) => snapshot.reviewStatus === "ACCEPTED").length;
      return {
        ...outcome,
        evidenceCount: matches.length,
        acceptedEvidenceCount,
        coverageStatus:
          acceptedEvidenceCount > 0
            ? ("COVERED" as const)
            : matches.length > 0
              ? ("NEEDS_REVIEW" as const)
              : ("NO_EVIDENCE" as const)
      };
    })
    .sort((left, right) => `${left.outcomeType}:${left.code}`.localeCompare(`${right.outcomeType}:${right.code}`));
}

function roundMetric(value: number) {
  return Math.round(value * 10) / 10;
}
