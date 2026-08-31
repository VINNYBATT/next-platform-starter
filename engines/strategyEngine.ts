/**
 * Other Side Strategy Engine (MASTER PROMPT §5).
 *
 * Evaluates multiple candidate paths (sequences of game+stake steps),
 * scores each with Monte Carlo-derived metrics, passes them through Risk
 * Guard, and ranks survivors by a risk-profile-aware score — never by raw
 * expected profit alone. A NO PLAY path is always present in the output
 * and wins whenever nothing else clears the bar.
 */
import { runSessionSimulation } from './montecarlo';
import { computeRiskOfRuin } from './riskOfRuin';
import { evaluateRiskGuard } from './riskGuard';
import { scoreConfidence } from './confidence';
import type {
  EvaluatedPath,
  NoPlayPath,
  RiskLimits,
  StrategyPath,
  StrategyPathMetrics,
  StrategyStep,
} from '@/types/domain';

export interface CandidatePath {
  id: string;
  label: string;
  steps: StrategyStep[];
}

const NO_PLAY: NoPlayPath = {
  id: 'no-play',
  label: 'NO PLAY',
  isNoPlay: true,
  reason: 'No sufficiently favorable opportunity was detected under your current risk limits.',
};

function evaluateStep(step: StrategyStep, limits: RiskLimits): StrategyPathMetrics {
  const simulation = runSessionSimulation({
    startingBankroll: limits.startingBankroll,
    stakePerRound: step.stake,
    target: limits.target,
    maxLoss: limits.maxLoss,
    roundModel: step.game.roundModel,
    maxRounds: limits.maxSessionRounds ?? 300,
    simulations: 5_000,
    // Deterministic-but-varied seed per game so paths aren't accidentally
    // correlated by sharing the same RNG stream.
    seed: hashSeed(step.game.gameId + step.label),
  });

  const bankrollUnits = Math.max(1, Math.floor(limits.startingBankroll / step.stake));
  const targetUnits = Math.max(bankrollUnits, Math.ceil(limits.target / step.stake));
  const ruin = computeRiskOfRuin({
    bankrollUnits,
    targetUnits,
    winProbability: step.game.roundModel.hitFrequency,
  });

  const confidence = scoreConfidence({
    sampleSize: step.game.dataQuality === 'HIGH' ? 500_000 : step.game.dataQuality === 'MODERATE' ? 50_000 : 500,
    dataSourceReliability: step.game.isSimulated ? 'UNVERIFIED' : 'PUBLIC',
    dataCompleteness: step.game.isSimulated ? 0.5 : 0.9,
  });

  return {
    probabilityOfReachingTarget: simulation.targetReachedPct / 100,
    probabilityOfExceedingMaxLoss: simulation.maxLossHitPct / 100,
    expectedValue: simulation.averageResult,
    expectedReturn: simulation.averageResult / limits.startingBankroll,
    volatility: simulation.p90Result - simulation.p10Result,
    variance: (simulation.p90Result - simulation.p10Result) ** 2,
    riskOfRuin: ruin.probabilityOfRuin,
    expectedDrawdown: simulation.averageMaxDrawdown,
    steps: 1,
    dataQuality: step.game.dataQuality,
    modelConfidence: confidence.level,
  };
}

function combinePathMetrics(stepMetrics: StrategyPathMetrics[]): StrategyPathMetrics {
  // Conservative aggregation across sequential steps: probabilities of the
  // path succeeding end-to-end multiply; loss/ruin probabilities are
  // treated as "at least one step breaches" (never smaller than the
  // largest single-step risk).
  const probabilityOfReachingTarget = stepMetrics.reduce(
    (acc, m) => acc * m.probabilityOfReachingTarget,
    1,
  );
  const probabilityOfExceedingMaxLoss = 1 - stepMetrics.reduce(
    (acc, m) => acc * (1 - m.probabilityOfExceedingMaxLoss),
    1,
  );
  const riskOfRuin = 1 - stepMetrics.reduce((acc, m) => acc * (1 - m.riskOfRuin), 1);
  const expectedValue = stepMetrics.reduce((acc, m) => acc + m.expectedValue, 0);
  const expectedReturn = stepMetrics.reduce((acc, m) => acc + m.expectedReturn, 0);
  const volatility = Math.sqrt(stepMetrics.reduce((acc, m) => acc + m.volatility ** 2, 0));
  const expectedDrawdown = Math.max(...stepMetrics.map((m) => m.expectedDrawdown));

  const dataQualityRank = { INSUFFICIENT: 0, LOW: 1, MODERATE: 2, HIGH: 3 } as const;
  const worstDataQuality = stepMetrics.reduce((worst, m) =>
    dataQualityRank[m.dataQuality] < dataQualityRank[worst] ? m.dataQuality : worst,
  stepMetrics[0]!.dataQuality);

  const confidenceRank = { LOW: 0, MEDIUM: 1, HIGH: 2 } as const;
  const worstConfidence = stepMetrics.reduce((worst, m) =>
    confidenceRank[m.modelConfidence] < confidenceRank[worst] ? m.modelConfidence : worst,
  stepMetrics[0]!.modelConfidence);

  return {
    probabilityOfReachingTarget,
    probabilityOfExceedingMaxLoss,
    expectedValue,
    expectedReturn,
    volatility,
    variance: volatility ** 2,
    riskOfRuin,
    expectedDrawdown,
    steps: stepMetrics.length,
    dataQuality: worstDataQuality,
    modelConfidence: worstConfidence,
  };
}

/**
 * Risk-profile-aware ranking score. Deliberately penalizes ruin risk far
 * more than it rewards raw upside, so a higher-EV/higher-ruin path does
 * not automatically outrank a steadier one (§5: "do not optimize only for
 * maximum potential profit").
 */
function rankScore(metrics: StrategyPathMetrics, limits: RiskLimits): number {
  const ruinPenaltyWeight = { CONSERVATIVE: 6, BALANCED: 3, AGGRESSIVE: 1.5 }[limits.riskProfile];
  const confidenceBonus = { LOW: 0, MEDIUM: 0.05, HIGH: 0.12 }[metrics.modelConfidence];
  return (
    metrics.probabilityOfReachingTarget -
    ruinPenaltyWeight * metrics.riskOfRuin -
    0.5 * metrics.probabilityOfExceedingMaxLoss +
    confidenceBonus
  );
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function evaluateStrategyPaths(
  candidates: CandidatePath[],
  limits: RiskLimits,
): EvaluatedPath[] {
  const evaluated: EvaluatedPath[] = candidates.map((candidate) => {
    const stepMetrics = candidate.steps.map((step) => evaluateStep(step, limits));
    const metrics = combinePathMetrics(stepMetrics);
    const verdict = evaluateRiskGuard(metrics, limits);

    const path: StrategyPath = {
      id: candidate.id,
      label: candidate.label,
      steps: candidate.steps,
      metrics,
      isNoPlay: false,
      ...(verdict.approved ? {} : { rejectedByRiskGuard: { reason: verdict.reason! } }),
    };
    return path;
  });

  const approved = evaluated.filter(
    (p): p is StrategyPath => !p.isNoPlay && !p.rejectedByRiskGuard,
  );

  const ranked = [...approved].sort((a, b) => rankScore(b.metrics, limits) - rankScore(a.metrics, limits));

  const rejected = evaluated.filter((p): p is StrategyPath => !p.isNoPlay && !!p.rejectedByRiskGuard);

  // NO PLAY always ships as an option. It ranks first whenever nothing
  // survives Risk Guard, or every approved path has a below-even chance of
  // reaching target relative to busting.
  const bestApproved = ranked[0];
  const noPlayShouldLead =
    !bestApproved || bestApproved.metrics.probabilityOfReachingTarget < bestApproved.metrics.riskOfRuin;

  const result: EvaluatedPath[] = noPlayShouldLead ? [NO_PLAY, ...ranked, ...rejected] : [...ranked, NO_PLAY, ...rejected];

  return result;
}
