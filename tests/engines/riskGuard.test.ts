import { describe, expect, it } from 'vitest';
import { buildStopConditions, evaluateRiskGuard } from '@/engines/riskGuard';
import type { RiskLimits, StrategyPathMetrics } from '@/types/domain';

const limits: RiskLimits = {
  startingBankroll: 100,
  target: 150,
  maxLoss: 15,
  riskProfile: 'CONSERVATIVE',
};

const baseMetrics: StrategyPathMetrics = {
  probabilityOfReachingTarget: 0.4,
  probabilityOfExceedingMaxLoss: 0.2,
  expectedValue: -2,
  expectedReturn: -0.02,
  volatility: 10,
  variance: 100,
  riskOfRuin: 0.1,
  expectedDrawdown: 5,
  steps: 1,
  dataQuality: 'MODERATE',
  modelConfidence: 'MEDIUM',
};

describe('Risk Guard', () => {
  it('approves a strategy within the conservative ruin ceiling', () => {
    const verdict = evaluateRiskGuard(baseMetrics, limits);
    expect(verdict.approved).toBe(true);
  });

  it('rejects a strategy exceeding the ruin ceiling for the risk profile', () => {
    const verdict = evaluateRiskGuard({ ...baseMetrics, riskOfRuin: 0.5 }, limits);
    expect(verdict.approved).toBe(false);
    expect(verdict.reason).toMatch(/Risk Guard/);
  });

  it('rejects a strategy built on insufficient data quality regardless of other metrics', () => {
    const verdict = evaluateRiskGuard({ ...baseMetrics, dataQuality: 'INSUFFICIENT', riskOfRuin: 0.01 }, limits);
    expect(verdict.approved).toBe(false);
  });

  it('a looser (aggressive) profile tolerates ruin risk a conservative profile would reject', () => {
    const aggressive: RiskLimits = { ...limits, riskProfile: 'AGGRESSIVE' };
    const verdict = evaluateRiskGuard({ ...baseMetrics, riskOfRuin: 0.4 }, aggressive);
    expect(verdict.approved).toBe(true);
  });

  it('builds explicit stop conditions from the limits', () => {
    const conditions = buildStopConditions(limits);
    expect(conditions.find((c) => c.code === 'MAX_LOSS')?.description).toContain('85.00');
    expect(conditions.find((c) => c.code === 'TARGET_REACHED')?.description).toContain('150.00');
  });
});
