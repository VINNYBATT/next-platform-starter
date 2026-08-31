/**
 * Model Confidence (MASTER PROMPT §11).
 *
 * A single, shared confidence scorer used everywhere a confidence badge is
 * shown (RTP engine, EV engine, strategy ranking, signals). This exists so
 * a small favorable-looking sample can never be independently labeled HIGH
 * confidence by one part of the app while another part is more careful.
 */
import { assessSampleSize, type SampleSizeQuality } from './statistics';

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export type ConfidenceLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export type DataSourceReliability = 'UNVERIFIED' | 'PUBLIC' | 'LICENSED_OFFICIAL';

export interface ConfidenceInputs {
  sampleSize: number;
  dataSourceReliability: DataSourceReliability;
  /** 0..1 — fraction of expected fields present / passing validation. */
  dataCompleteness: number;
  /** Optional: out-of-sample / backtest performance flag from model tracking. */
  outOfSampleValidated?: boolean;
}

export interface ConfidenceResult {
  level: ConfidenceLevel;
  score: number; // 0..100, for display/sorting — the level is the source of truth
  sampleSizeQuality: SampleSizeQuality;
  reasons: string[];
  caveats: string[];
}

const RELIABILITY_POINTS: Record<DataSourceReliability, number> = {
  UNVERIFIED: 0,
  PUBLIC: 15,
  LICENSED_OFFICIAL: 30,
};

const SAMPLE_POINTS: Record<SampleSizeQuality, number> = {
  INSUFFICIENT: 0,
  LOW: 15,
  MODERATE: 30,
  HIGH: 40,
};

export function scoreConfidence(inputs: ConfidenceInputs): ConfidenceResult {
  const sampleSizeQuality = assessSampleSize(inputs.sampleSize);
  const reasons: string[] = [];
  const caveats: string[] = [];

  let score = 0;

  score += SAMPLE_POINTS[sampleSizeQuality];
  reasons.push(`Sample size: ${inputs.sampleSize.toLocaleString()} rounds (${sampleSizeQuality}).`);
  if (sampleSizeQuality === 'INSUFFICIENT' || sampleSizeQuality === 'LOW') {
    caveats.push('Sample size is small — observed statistics may not reflect the long-run rate.');
  }

  score += RELIABILITY_POINTS[inputs.dataSourceReliability];
  reasons.push(`Data source reliability: ${inputs.dataSourceReliability}.`);
  if (inputs.dataSourceReliability === 'UNVERIFIED') {
    caveats.push('Data source has not been verified as licensed/official.');
  }

  const completenessPoints = Math.round(clamp01(inputs.dataCompleteness) * 20);
  score += completenessPoints;
  reasons.push(`Data completeness: ${Math.round(clamp01(inputs.dataCompleteness) * 100)}%.`);

  if (inputs.outOfSampleValidated) {
    score += 10;
    reasons.push('Model has been validated on out-of-sample data.');
  } else {
    caveats.push('No out-of-sample validation recorded yet for this model version.');
  }

  score = Math.min(100, score);

  // A favorable-looking result on a small/unreliable sample is capped —
  // this is the rule that stops "profitable in 40 rounds" from ever
  // reading as HIGH confidence (MASTER PROMPT §11).
  let level: ConfidenceLevel;
  if (sampleSizeQuality === 'INSUFFICIENT' || inputs.dataSourceReliability === 'UNVERIFIED') {
    level = 'LOW';
  } else if (score >= 75 && sampleSizeQuality === 'HIGH') {
    level = 'HIGH';
  } else if (score >= 45) {
    level = 'MEDIUM';
  } else {
    level = 'LOW';
  }

  return { level, score, sampleSizeQuality, reasons, caveats };
}
