import { describe, expect, it } from 'vitest';
import { computeRtp, houseEdge } from '@/engines/rtp';

describe('RTP engine', () => {
  it('house edge is the complement of RTP', () => {
    expect(houseEdge(0.96)).toBeCloseTo(0.04, 10);
  });

  it('reports null observed RTP with zero rounds analyzed', () => {
    const result = computeRtp({
      theoreticalRtp: 0.96,
      totalWagered: 0,
      totalPaidOut: 0,
      roundsAnalyzed: 0,
      dataSourceReliability: 'UNVERIFIED',
      dataCompleteness: 0,
    });
    expect(result.observedRtp).toBeNull();
    expect(result.confidence.level).toBe('LOW');
  });

  it('computes observed RTP as paid-out / wagered', () => {
    const result = computeRtp({
      theoreticalRtp: 0.96,
      totalWagered: 100_000,
      totalPaidOut: 96_500,
      roundsAnalyzed: 100_000,
      dataSourceReliability: 'LICENSED_OFFICIAL',
      dataCompleteness: 1,
    });
    expect(result.observedRtp).toBeCloseTo(0.965, 10);
    expect(result.observedHouseEdge).toBeCloseTo(0.035, 10);
  });

  it('never reaches HIGH confidence on a small unverified sample even if it looks profitable', () => {
    const result = computeRtp({
      theoreticalRtp: 0.96,
      totalWagered: 40,
      totalPaidOut: 60, // looks great, but n=40 and unverified source
      roundsAnalyzed: 40,
      dataSourceReliability: 'UNVERIFIED',
      dataCompleteness: 0.5,
    });
    expect(result.confidence.level).not.toBe('HIGH');
  });
});
