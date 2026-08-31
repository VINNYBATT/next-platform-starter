/**
 * Risk Guard (MASTER PROMPT §13–14).
 *
 * Every generated strategy must respect the user's declared limits. This
 * module is the single gate all strategies pass through before they can be
 * shown as viable — it never adjusts a user's limits to make a strategy
 * fit; it rejects the strategy instead.
 */
import {
  RISK_PROFILE_RUIN_TOLERANCE,
  type RiskLimits,
  type StrategyPathMetrics,
} from '@/types/domain';

export interface RiskGuardVerdict {
  approved: boolean;
  reason?: string;
}

export function evaluateRiskGuard(
  metrics: StrategyPathMetrics,
  limits: RiskLimits,
): RiskGuardVerdict {
  const ruinTolerance = RISK_PROFILE_RUIN_TOLERANCE[limits.riskProfile];

  if (metrics.riskOfRuin > ruinTolerance) {
    return {
      approved: false,
      reason: `Strategy rejected by Risk Guard: risk of ruin ${(metrics.riskOfRuin * 100).toFixed(1)}% exceeds the ${(ruinTolerance * 100).toFixed(0)}% ceiling for a ${limits.riskProfile.toLowerCase()} profile.`,
    };
  }

  if (metrics.probabilityOfExceedingMaxLoss > ruinTolerance + 0.1) {
    return {
      approved: false,
      reason: `Strategy rejected by Risk Guard: probability of exceeding your maximum loss (${(metrics.probabilityOfExceedingMaxLoss * 100).toFixed(1)}%) is too high for your risk profile.`,
    };
  }

  if (metrics.dataQuality === 'INSUFFICIENT') {
    return {
      approved: false,
      reason: 'Strategy rejected by Risk Guard: insufficient data quality to support a recommendation.',
    };
  }

  return { approved: true };
}

export interface StopCondition {
  code: string;
  description: string;
}

/** Builds the explicit stop conditions every plan must ship with (§14). */
export function buildStopConditions(limits: RiskLimits): StopCondition[] {
  const stopBankroll = limits.startingBankroll - limits.maxLoss;
  return [
    {
      code: 'MAX_LOSS',
      description: `STOP IF BANKROLL ≤ ${stopBankroll.toFixed(2)}`,
    },
    {
      code: 'TARGET_REACHED',
      description: `STOP IF TARGET ≥ ${limits.target.toFixed(2)}`,
    },
    {
      code: 'DATA_QUALITY_DROP',
      description: 'STOP IF DATA QUALITY DROPS below the level this plan was built on',
    },
    {
      code: 'CONFIDENCE_DROP',
      description: 'STOP IF MODEL CONFIDENCE FALLS below the level this plan was built on',
    },
    {
      code: 'EDGE_DISAPPEARS',
      description: 'STOP IF THE PREVIOUSLY IDENTIFIED EDGE DISAPPEARS',
    },
  ];
}
