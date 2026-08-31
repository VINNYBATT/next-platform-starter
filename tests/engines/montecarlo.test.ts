import { describe, expect, it } from 'vitest';
import { runSessionSimulation } from '@/engines/montecarlo';

const roundModel = { hitFrequency: 0.3, theoreticalRtp: 0.96, volatility: 'MEDIUM' as const };

describe('Monte Carlo session simulator', () => {
  it('is deterministic for a fixed seed', () => {
    const input = {
      startingBankroll: 100,
      stakePerRound: 2,
      target: 150,
      maxLoss: 15,
      roundModel,
      simulations: 500,
      seed: 7,
    };
    const a = runSessionSimulation(input);
    const b = runSessionSimulation(input);
    expect(a).toEqual(b);
  });

  it('produces percentages within [0, 100] and consistent labeling', () => {
    const result = runSessionSimulation({
      startingBankroll: 100,
      stakePerRound: 2,
      target: 150,
      maxLoss: 15,
      roundModel,
      simulations: 1000,
      seed: 1,
    });
    expect(result.isSimulation).toBe(true);
    for (const pct of [result.targetReachedPct, result.maxLossHitPct, result.bankruptPct]) {
      expect(pct).toBeGreaterThanOrEqual(0);
      expect(pct).toBeLessThanOrEqual(100);
    }
  });

  it('a strict negative-EV game should reach a generous target less than half the time', () => {
    const result = runSessionSimulation({
      startingBankroll: 100,
      stakePerRound: 5,
      target: 1000, // very ambitious relative to bankroll
      maxLoss: 100,
      roundModel: { hitFrequency: 0.3, theoreticalRtp: 0.9, volatility: 'LOW' },
      simulations: 2000,
      seed: 3,
    });
    expect(result.targetReachedPct).toBeLessThan(50);
  });
});
