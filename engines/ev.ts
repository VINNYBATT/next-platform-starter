/**
 * Expected Value Engine (MASTER PROMPT §10).
 *
 * EV = expected return − stake, for a game-round context.
 * For odds-based markets: impliedProbability = 1 / decimalOdds, compared
 * against a model probability to decide whether an edge is plausible.
 *
 * `classifyEdge` refuses to call something a "positive EV opportunity"
 * unless statistical support (confidence) clears a bar — model noise on a
 * thin sample must never be reported as an edge (MASTER PROMPT §10).
 */
import type { ConfidenceLevel } from './confidence';

export function expectedValueFromRtp(stake: number, rtp: number): number {
  return stake * rtp - stake;
}

export function impliedProbability(decimalOdds: number): number {
  if (decimalOdds <= 1) throw new Error('decimalOdds must be > 1');
  return 1 / decimalOdds;
}

export function fairOdds(probability: number): number {
  if (probability <= 0 || probability >= 1) throw new Error('probability must be in (0,1)');
  return 1 / probability;
}

export interface EvComparisonInput {
  modelProbability: number; // the model's estimate of the event's true probability
  availableOdds: number; // decimal odds actually offered
  stake: number;
}

export interface EvComparisonResult {
  modelProbability: number;
  impliedProbability: number;
  fairOdds: number;
  availableOdds: number;
  edge: number; // modelProbability - impliedProbability
  expectedValue: number; // for `stake` at availableOdds, per model probability
}

export function compareEv(input: EvComparisonInput): EvComparisonResult {
  const implied = impliedProbability(input.availableOdds);
  const edge = input.modelProbability - implied;
  const expectedValue =
    input.modelProbability * (input.stake * (input.availableOdds - 1)) -
    (1 - input.modelProbability) * input.stake;

  return {
    modelProbability: input.modelProbability,
    impliedProbability: implied,
    fairOdds: fairOdds(input.modelProbability),
    availableOdds: input.availableOdds,
    edge,
    expectedValue,
  };
}

export type EdgeClassification = 'POSITIVE_EDGE' | 'NO_EDGE' | 'NEGATIVE_EDGE';

/**
 * Only ever returns POSITIVE_EDGE when both the measured edge is
 * meaningfully positive AND confidence is not LOW. A small numeric edge
 * riding on a thin/unreliable sample is classified NO_EDGE, matching the
 * product principle "never treat model noise as an edge".
 */
export function classifyEdge(
  edge: number,
  confidence: ConfidenceLevel,
  minimumMeaningfulEdge = 0.02,
): EdgeClassification {
  if (confidence === 'LOW') return 'NO_EDGE';
  if (edge >= minimumMeaningfulEdge) return 'POSITIVE_EDGE';
  if (edge <= -minimumMeaningfulEdge) return 'NEGATIVE_EDGE';
  return 'NO_EDGE';
}
