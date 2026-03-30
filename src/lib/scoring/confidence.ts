import type { ConfidenceGrade, SourceItem, SourceTier } from "@/lib/db/schema";

const tierWeight: Record<SourceTier, number> = {
  A: 1,
  B: 0.65,
  C: 0.35
};

export function gradeFromScore(score: number): ConfidenceGrade {
  if (score >= 0.75) return "high";
  if (score >= 0.5) return "medium";
  return "low";
}

export function scoreSources(sources: SourceItem[]): number {
  if (sources.length === 0) return 0.2;
  const total = sources.reduce((sum, source) => sum + tierWeight[source.tier], 0);
  return Math.min(1, total / Math.max(2, sources.length));
}

export function gradeForSourceSet(sources: SourceItem[]): ConfidenceGrade {
  return gradeFromScore(scoreSources(sources));
}
