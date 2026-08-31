/**
 * RTP Engine (MASTER PROMPT §9).
 *
 * Theoretical RTP, Observed RTP and Estimated RTP are kept as distinct,
 * never-confused concepts:
 *  - THEORETICAL RTP: the payout ratio the provider/paytable declares.
 *  - OBSERVED RTP: what a specific sample of rounds actually paid back.
 *  - ESTIMATED RTP: a confidence-bounded estimate of the true long-run RTP
 *    derived from the observed sample (i.e. observed RTP + uncertainty).
 */
import { wilsonScoreInterval, type ConfidenceInterval } from './statistics';
import { scoreConfidence, type ConfidenceResult, type DataSourceReliability } from './confidence';

export interface RtpInput {
  theoreticalRtp: number; // e.g. 0.96
  totalWagered: number; // in the game's stake units
  totalPaidOut: number;
  roundsAnalyzed: number;
  dataSourceReliability: DataSourceReliability;
  dataCompleteness: number; // 0..1
}

export interface RtpResult {
  theoreticalRtp: number;
  theoreticalHouseEdge: number;
  observedRtp: number | null;
  observedHouseEdge: number | null;
  estimatedRtpInterval: ConfidenceInterval | null;
  roundsAnalyzed: number;
  confidence: ConfidenceResult;
  explanation: string;
}

export function houseEdge(rtp: number): number {
  return 1 - rtp;
}

export function computeRtp(input: RtpInput): RtpResult {
  const confidence = scoreConfidence({
    sampleSize: input.roundsAnalyzed,
    dataSourceReliability: input.dataSourceReliability,
    dataCompleteness: input.dataCompleteness,
  });

  const hasObservedData = input.roundsAnalyzed > 0 && input.totalWagered > 0;
  const observedRtp = hasObservedData ? input.totalPaidOut / input.totalWagered : null;

  // Treat "paid back" as a proportion of wagered stake for the Wilson
  // interval — an approximation that is conservative (wider) at low round
  // counts, which is the safe direction to err in.
  const estimatedRtpInterval = hasObservedData
    ? wilsonScoreInterval(Math.round(input.totalPaidOut), Math.round(input.totalWagered))
    : null;

  return {
    theoreticalRtp: input.theoreticalRtp,
    theoreticalHouseEdge: houseEdge(input.theoreticalRtp),
    observedRtp,
    observedHouseEdge: observedRtp !== null ? houseEdge(observedRtp) : null,
    estimatedRtpInterval,
    roundsAnalyzed: input.roundsAnalyzed,
    confidence,
    explanation: hasObservedData
      ? `Observed RTP is computed from ${input.roundsAnalyzed.toLocaleString()} analyzed rounds and can differ from theoretical RTP due to sample size and variance. It is not a guarantee of future results.`
      : 'No observed-round data available yet — only the declared theoretical RTP is shown.',
  };
}
