import { describe, expect, it } from 'vitest';
import { classifyEdge, compareEv, expectedValueFromRtp, fairOdds, impliedProbability } from '@/engines/ev';

describe('EV engine', () => {
  it('EV from RTP is negative for sub-100% RTP', () => {
    expect(expectedValueFromRtp(100, 0.96)).toBeCloseTo(-4, 10);
  });

  it('implied probability and fair odds are inverses', () => {
    const p = impliedProbability(2.5);
    expect(p).toBeCloseTo(0.4, 10);
    expect(fairOdds(p)).toBeCloseTo(2.5, 10);
  });

  it('rejects invalid odds/probabilities', () => {
    expect(() => impliedProbability(1)).toThrow();
    expect(() => fairOdds(0)).toThrow();
    expect(() => fairOdds(1)).toThrow();
  });

  it('computes EV comparison consistently', () => {
    const result = compareEv({ modelProbability: 0.55, availableOdds: 2.0, stake: 10 });
    expect(result.impliedProbability).toBeCloseTo(0.5, 10);
    expect(result.edge).toBeCloseTo(0.05, 10);
    // EV = 0.55*10 - 0.45*10 = 1
    expect(result.expectedValue).toBeCloseTo(1, 10);
  });

  it('never classifies a positive edge under LOW confidence', () => {
    expect(classifyEdge(0.1, 'LOW')).toBe('NO_EDGE');
  });

  it('classifies a meaningful positive edge under sufficient confidence', () => {
    expect(classifyEdge(0.05, 'HIGH')).toBe('POSITIVE_EDGE');
  });

  it('treats a small edge as noise, not an opportunity', () => {
    expect(classifyEdge(0.005, 'HIGH')).toBe('NO_EDGE');
  });
});
