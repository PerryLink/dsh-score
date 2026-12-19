import { describe, expect, it } from 'vitest';
import { buildUnifiedQualityReport } from '../src/v2-unified-report.js';

describe('dsh-score v2 unified quality report', () => {
  it('aggregates scores and emits repo@headSha GraphQL cache key', () => {
    const report = buildUnifiedQualityReport({
      plugin: 'dsh-fast',
      repo: 'PerryLink/dsh-fast',
      headSha: 'abc1234',
      dimensions: [
        { name: 'install', score: 20, maxScore: 20, evidenceTimestamp: '2026-12-18T00:00:00Z' },
        { name: 'security', score: 18, maxScore: 20, evidenceTimestamp: '2026-12-18T00:00:00Z' },
      ],
    });
    expect(report.schema).toBe('dsh-quality-report/v2');
    expect(report.totalScore).toBe(38);
    expect(report.maxScore).toBe(40);
    expect(report.graphqlCacheKey).toBe('PerryLink/dsh-fast@abc1234');
  });
});
