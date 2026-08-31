/**
 * Risk-of-ruin / bankroll math.
 *
 * Uses the classic gambler's-ruin closed form for a negative house-edge
 * game with flat unit staking, which is the right honest baseline: it
 * assumes independent trials and a fixed edge, and says so.
 */

export interface RiskOfRuinInput {
  bankrollUnits: number; // bankroll expressed in bet-sized units
  targetUnits: number; // target expressed in bet-sized units (>= bankroll)
  winProbability: number; // probability of winning a single unit bet (0..1)
}

export interface RiskOfRuinResult {
  probabilityOfRuin: number;
  probabilityOfReachingTarget: number;
  assumptions: string[];
}

/**
 * Gambler's ruin: probability of hitting 0 before reaching `targetUnits`,
 * starting from `bankrollUnits`, for a random walk with win prob `p` per
 * unit-sized step (win: +1, lose: -1).
 */
export function computeRiskOfRuin(input: RiskOfRuinInput): RiskOfRuinResult {
  const { bankrollUnits: b, targetUnits: target, winProbability: p } = input;
  const q = 1 - p;
  const assumptions = [
    'Independent trials with a fixed win probability per unit stake.',
    'Flat (non-progressive) staking — no martingale / bet-escalation assumed.',
    'Approximates continuous outcomes as a discrete unit random walk.',
  ];

  if (b <= 0) return { probabilityOfRuin: 1, probabilityOfReachingTarget: 0, assumptions };
  if (target <= b) {
    return { probabilityOfRuin: 0, probabilityOfReachingTarget: 1, assumptions };
  }

  let probabilityOfReachingTarget: number;
  if (Math.abs(p - 0.5) < 1e-9) {
    probabilityOfReachingTarget = b / target;
  } else {
    const ratio = q / p;
    probabilityOfReachingTarget = (1 - ratio ** b) / (1 - ratio ** target);
  }

  return {
    probabilityOfRuin: 1 - probabilityOfReachingTarget,
    probabilityOfReachingTarget,
    assumptions,
  };
}

export interface DrawdownStats {
  maxDrawdown: number;
  maxDrawdownPercent: number;
}

export function computeMaxDrawdown(equityCurve: number[]): DrawdownStats {
  let peak = -Infinity;
  let maxDrawdown = 0;
  let maxDrawdownPercent = 0;

  for (const value of equityCurve) {
    peak = Math.max(peak, value);
    const drawdown = peak - value;
    const drawdownPercent = peak > 0 ? drawdown / peak : 0;
    maxDrawdown = Math.max(maxDrawdown, drawdown);
    maxDrawdownPercent = Math.max(maxDrawdownPercent, drawdownPercent);
  }

  return { maxDrawdown, maxDrawdownPercent };
}
