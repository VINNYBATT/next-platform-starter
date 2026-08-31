import { describe, expect, it } from 'vitest';
import { computeMaxDrawdown, computeRiskOfRuin } from '@/engines/riskOfRuin';

describe('risk of ruin', () => {
  it('is 0 when bankroll already meets target', () => {
    const result = computeRiskOfRuin({ bankrollUnits: 10, targetUnits: 5, winProbability: 0.5 });
    expect(result.probabilityOfRuin).toBe(0);
    expect(result.probabilityOfReachingTarget).toBe(1);
  });

  it('is 1 when bankroll is zero', () => {
    const result = computeRiskOfRuin({ bankrollUnits: 0, targetUnits: 10, winProbability: 0.5 });
    expect(result.probabilityOfRuin).toBe(1);
  });

  it('fair coin: probability of reaching target equals bankroll/target', () => {
    const result = computeRiskOfRuin({ bankrollUnits: 10, targetUnits: 20, winProbability: 0.5 });
    expect(result.probabilityOfReachingTarget).toBeCloseTo(0.5, 10);
  });

  it('a house-edge game yields a lower reach-target probability than a fair game at same distance', () => {
    const fair = computeRiskOfRuin({ bankrollUnits: 20, targetUnits: 40, winProbability: 0.5 });
    const houseEdge = computeRiskOfRuin({ bankrollUnits: 20, targetUnits: 40, winProbability: 0.47 });
    expect(houseEdge.probabilityOfReachingTarget).toBeLessThan(fair.probabilityOfReachingTarget);
  });

  it('max drawdown tracks the largest peak-to-trough decline', () => {
    const curve = [100, 120, 90, 110, 60, 130];
    const { maxDrawdown } = computeMaxDrawdown(curve);
    expect(maxDrawdown).toBeCloseTo(60, 10); // 120 -> 60
  });
});
