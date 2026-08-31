/**
 * Statistical Engine (MASTER PROMPT §8).
 *
 * IMPORTANT: for independent RNG casino games, historical outcomes are NOT
 * evidence that the next round is more likely to land a specific way.
 * Functions here surface distributional facts and randomness diagnostics —
 * they never output a "next spin" prediction, and `runsTest` /
 * `autocorrelation` exist specifically to let the rest of the system say
 * "No predictive signal detected." when that is the honest answer.
 */
import { chiSquareCdf, normalCdf, normalInvCdf } from './math';

export function mean(values: number[]): number {
  if (values.length === 0) return NaN;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function median(values: number[]): number {
  if (values.length === 0) return NaN;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1]! + sorted[mid]!) / 2 : sorted[mid]!;
}

export function variance(values: number[], sample = true): number {
  if (values.length < (sample ? 2 : 1)) return NaN;
  const m = mean(values);
  const sumSq = values.reduce((sum, v) => sum + (v - m) ** 2, 0);
  return sumSq / (values.length - (sample ? 1 : 0));
}

export function stddev(values: number[], sample = true): number {
  return Math.sqrt(variance(values, sample));
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) return NaN;
  if (p <= 0) return Math.min(...values);
  if (p >= 100) return Math.max(...values);
  const sorted = [...values].sort((a, b) => a - b);
  const rank = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(rank);
  const upper = Math.ceil(rank);
  if (lower === upper) return sorted[lower]!;
  const weight = rank - lower;
  return sorted[lower]! * (1 - weight) + sorted[upper]! * weight;
}

export interface ConfidenceInterval {
  lower: number;
  upper: number;
  level: number; // e.g. 0.95
  marginOfError: number;
}

/** Confidence interval for a sample mean using the normal approximation. */
export function confidenceIntervalMean(values: number[], level = 0.95): ConfidenceInterval {
  const m = mean(values);
  const se = stddev(values, true) / Math.sqrt(values.length);
  const z = normalInvCdf(1 - (1 - level) / 2);
  const marginOfError = z * se;
  return { lower: m - marginOfError, upper: m + marginOfError, level, marginOfError };
}

/**
 * Wilson score interval for a proportion (e.g. RTP expressed as a payout
 * ratio, or hit frequency). More reliable than the normal approximation at
 * small sample sizes / proportions near 0 or 1.
 */
export function wilsonScoreInterval(
  successes: number,
  trials: number,
  level = 0.95,
): ConfidenceInterval {
  if (trials === 0) return { lower: NaN, upper: NaN, level, marginOfError: NaN };
  const z = normalInvCdf(1 - (1 - level) / 2);
  const p = successes / trials;
  const denominator = 1 + (z * z) / trials;
  const center = p + (z * z) / (2 * trials);
  const margin = z * Math.sqrt((p * (1 - p)) / trials + (z * z) / (4 * trials * trials));
  return {
    lower: (center - margin) / denominator,
    upper: (center + margin) / denominator,
    level,
    marginOfError: margin / denominator,
  };
}

export type SampleSizeQuality = 'INSUFFICIENT' | 'LOW' | 'MODERATE' | 'HIGH';

/**
 * Heuristic sample-size tiers for RNG casino-round data. Thresholds are
 * intentionally conservative: casino outcomes are high-variance, so tens of
 * thousands of rounds are still a thin sample for tail events.
 */
export function assessSampleSize(n: number): SampleSizeQuality {
  if (n < 1_000) return 'INSUFFICIENT';
  if (n < 50_000) return 'LOW';
  if (n < 500_000) return 'MODERATE';
  return 'HIGH';
}

export interface AnomalyResult {
  index: number;
  value: number;
  /** Modified (median/MAD-based) z-score — robust to the outlier itself skewing mean/stddev. */
  zScore: number;
}

/**
 * Robust outlier detection via the median absolute deviation (MAD) based
 * modified z-score (Iglewicz & Hoaglin). A plain mean/stddev z-score
 * suffers from "masking": a single large outlier inflates the stddev
 * enough to hide itself. Using the median and MAD instead keeps the
 * reference point insensitive to the outliers being searched for.
 */
export function detectAnomalies(values: number[], threshold = 3.5): AnomalyResult[] {
  if (values.length === 0) return [];
  const med = median(values);
  const absDeviations = values.map((v) => Math.abs(v - med));
  const mad = median(absDeviations);
  if (!mad) return [];
  return values
    .map((value, index) => ({ index, value, zScore: (0.6745 * (value - med)) / mad }))
    .filter((point) => Math.abs(point.zScore) >= threshold);
}

export interface RunsTestResult {
  runs: number;
  expectedRuns: number;
  zStatistic: number;
  pValue: number;
  predictiveSignalDetected: boolean;
}

/**
 * Wald–Wolfowitz runs test on a binary sequence (e.g. win/loss, above/below
 * median). Tests whether the sequence deviates from what independent draws
 * would produce — i.e. whether there is streak/anti-streak structure that
 * would NOT be expected under a fair, memoryless RNG.
 */
export function runsTest(binarySequence: boolean[]): RunsTestResult {
  const n1 = binarySequence.filter(Boolean).length;
  const n2 = binarySequence.length - n1;
  let runs = binarySequence.length > 0 ? 1 : 0;
  for (let i = 1; i < binarySequence.length; i++) {
    if (binarySequence[i] !== binarySequence[i - 1]) runs++;
  }

  if (n1 === 0 || n2 === 0) {
    return { runs, expectedRuns: runs, zStatistic: 0, pValue: 1, predictiveSignalDetected: false };
  }

  const n = n1 + n2;
  const expectedRuns = (2 * n1 * n2) / n + 1;
  const varianceRuns =
    (2 * n1 * n2 * (2 * n1 * n2 - n)) / (n * n * (n - 1));
  const sd = Math.sqrt(Math.max(varianceRuns, 0));
  const z = sd === 0 ? 0 : (runs - expectedRuns) / sd;
  const pValue = 2 * (1 - normalCdf(Math.abs(z)));

  return {
    runs,
    expectedRuns,
    zStatistic: z,
    pValue,
    // Statistically significant deviation from randomness at 95% — even
    // then, this flags non-randomness in the sample, NOT a betable edge.
    predictiveSignalDetected: pValue < 0.05,
  };
}

/** Pearson autocorrelation of a series at a given lag. */
export function autocorrelation(values: number[], lag: number): number {
  if (lag <= 0 || lag >= values.length) return NaN;
  const m = mean(values);
  let numerator = 0;
  let denominator = 0;
  for (let i = 0; i < values.length; i++) {
    denominator += (values[i]! - m) ** 2;
    if (i >= lag) numerator += (values[i]! - m) * (values[i - lag]! - m);
  }
  return denominator === 0 ? 0 : numerator / denominator;
}

export interface ChangePointResult {
  detected: boolean;
  index: number | null;
  cusumScore: number;
  note: string;
}

/**
 * Lightweight two-sided CUSUM change-point heuristic. This is explicitly a
 * heuristic, not a formally validated change-point model — callers must
 * treat a positive result as "worth investigating", not as proof.
 */
export function detectChangePoint(values: number[], sensitivity = 5): ChangePointResult {
  if (values.length < 20) {
    return { detected: false, index: null, cusumScore: 0, note: 'Sample too small for change-point analysis.' };
  }
  const m = mean(values);
  const sd = stddev(values, true) || 1;
  let cusumPos = 0;
  let cusumNeg = 0;
  let maxScore = 0;
  let changeIndex: number | null = null;
  const k = 0.5 * sd;
  const threshold = sensitivity * sd;

  values.forEach((v, i) => {
    cusumPos = Math.max(0, cusumPos + (v - m - k));
    cusumNeg = Math.min(0, cusumNeg + (v - m + k));
    const score = Math.max(cusumPos, Math.abs(cusumNeg));
    if (score > maxScore) {
      maxScore = score;
      changeIndex = i;
    }
  });

  const detected = maxScore > threshold;
  return {
    detected,
    index: detected ? changeIndex : null,
    cusumScore: maxScore,
    note: detected
      ? 'Possible change point detected — treat as a prompt for deeper review, not a conclusion.'
      : 'No change point detected above the sensitivity threshold.',
  };
}

export interface GoodnessOfFitResult {
  chiSquareStatistic: number;
  degreesOfFreedom: number;
  pValue: number;
  fitsExpectedDistribution: boolean;
}

/** Chi-square goodness-of-fit test against a theoretical distribution. */
export function chiSquareGoodnessOfFit(
  observed: number[],
  expected: number[],
): GoodnessOfFitResult {
  if (observed.length !== expected.length || observed.length < 2) {
    throw new Error('observed and expected must be same non-trivial length');
  }
  let statistic = 0;
  for (let i = 0; i < observed.length; i++) {
    const e = expected[i]!;
    if (e > 0) statistic += ((observed[i]! - e) ** 2) / e;
  }
  const df = observed.length - 1;
  const pValue = 1 - chiSquareCdf(statistic, df);
  return {
    chiSquareStatistic: statistic,
    degreesOfFreedom: df,
    pValue,
    fitsExpectedDistribution: pValue >= 0.05,
  };
}
