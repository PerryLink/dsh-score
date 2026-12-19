export interface ScoreDimension {
  name: string;
  score: number;
  maxScore: number;
  evidenceTimestamp: string;
}

export interface UnifiedQualityReport {
  schema: 'dsh-quality-report/v2';
  plugin: string;
  generatedAt: string;
  totalScore: number;
  maxScore: number;
  dimensions: ScoreDimension[];
  graphqlCacheKey: string;
}

/**
 * Builds a unified v2.0 JSON quality report with `(repo, headSha)` cache key
 * (avoiding invalid GraphQL ETag/304 assumptions).
 */
export function buildUnifiedQualityReport(input: {
  plugin: string;
  repo: string;
  headSha: string;
  dimensions: ScoreDimension[];
  generatedAt?: string;
}): UnifiedQualityReport {
  const totalScore = input.dimensions.reduce((sum, d) => sum + d.score, 0);
  const maxScore = input.dimensions.reduce((sum, d) => sum + d.maxScore, 0);
  return {
    schema: 'dsh-quality-report/v2',
    plugin: input.plugin,
    generatedAt: input.generatedAt ?? new Date().toISOString(),
    totalScore,
    maxScore,
    dimensions: input.dimensions,
    graphqlCacheKey: `${input.repo}@${input.headSha}`,
  };
}
