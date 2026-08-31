import { describe, expect, it } from 'vitest';
import { scoreConfidence } from '@/engines/confidence';

describe('confidence scoring', () => {
  it('a tiny unverified sample is always LOW, regardless of completeness', () => {
    const result = scoreConfidence({
      sampleSize: 20,
      dataSourceReliability: 'UNVERIFIED',
      dataCompleteness: 1,
    });
    expect(result.level).toBe('LOW');
  });

  it('a large, licensed, complete, validated sample reaches HIGH', () => {
    const result = scoreConfidence({
      sampleSize: 2_000_000,
      dataSourceReliability: 'LICENSED_OFFICIAL',
      dataCompleteness: 1,
      outOfSampleValidated: true,
    });
    expect(result.level).toBe('HIGH');
  });

  it('a moderate sample from a public source lands in MEDIUM, not HIGH', () => {
    const result = scoreConfidence({
      sampleSize: 80_000,
      dataSourceReliability: 'PUBLIC',
      dataCompleteness: 0.8,
    });
    expect(result.level).not.toBe('HIGH');
  });
});
