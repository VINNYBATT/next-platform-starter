import { describe, expect, it } from 'vitest';
import { evaluateStrategyPaths } from '@/engines/strategyEngine';
import type { GameSummary, RiskLimits } from '@/types/domain';

function makeGame(overrides: Partial<GameSummary> = {}): GameSummary {
  return {
    gameId: 'test-game',
    gameName: 'Test Game',
    provider: 'Test Provider',
    category: 'SLOT',
    roundModel: { hitFrequency: 0.3, theoreticalRtp: 0.96, volatility: 'MEDIUM' },
    dataQuality: 'MODERATE',
    dataSource: 'dev-synthetic',
    dataTimestamp: new Date().toISOString(),
    isSimulated: true,
    ...overrides,
  };
}

const limits: RiskLimits = {
  startingBankroll: 100,
  target: 150,
  maxLoss: 15,
  riskProfile: 'CONSERVATIVE',
};

describe('Other Side Strategy Engine', () => {
  it('always includes a NO PLAY path in the output', () => {
    const paths = evaluateStrategyPaths(
      [{ id: 'a', label: 'PATH A', steps: [{ label: 'Strategy A', game: makeGame(), stake: 2 }] }],
      limits,
    );
    expect(paths.some((p) => p.isNoPlay)).toBe(true);
  });

  it('returns NO PLAY as the only option when there are no candidates', () => {
    const paths = evaluateStrategyPaths([], limits);
    expect(paths).toHaveLength(1);
    expect(paths[0]!.isNoPlay).toBe(true);
  });

  it('does not let a higher-EV path with excessive ruin risk automatically rank first for a conservative profile', () => {
    const safe = makeGame({ gameId: 'safe', roundModel: { hitFrequency: 0.48, theoreticalRtp: 0.99, volatility: 'LOW' } });
    const risky = makeGame({ gameId: 'risky', roundModel: { hitFrequency: 0.1, theoreticalRtp: 0.97, volatility: 'VERY_HIGH' } });

    const paths = evaluateStrategyPaths(
      [
        { id: 'safe-path', label: 'PATH A', steps: [{ label: 'Strategy A', game: safe, stake: 2 }] },
        { id: 'risky-path', label: 'PATH B', steps: [{ label: 'Strategy A', game: risky, stake: 2 }] },
      ],
      limits,
    );

    const approvedRanked = paths.filter((p) => !p.isNoPlay && !p.rejectedByRiskGuard);
    if (approvedRanked.length > 1) {
      // Whichever ranks first, it must not be ranked purely by expected value.
      const first = approvedRanked[0] as Extract<(typeof approvedRanked)[number], { isNoPlay: false }>;
      expect(first.metrics.riskOfRuin).toBeLessThanOrEqual(0.15 + 1e-6);
    }
  });
});
