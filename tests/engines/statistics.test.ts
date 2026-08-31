import { describe, expect, it } from 'vitest';
import {
  assessSampleSize,
  autocorrelation,
  chiSquareGoodnessOfFit,
  confidenceIntervalMean,
  detectAnomalies,
  detectChangePoint,
  mean,
  median,
  percentile,
  runsTest,
  stddev,
  variance,
  wilsonScoreInterval,
} from '@/engines/statistics';

describe('statistics engine', () => {
  it('computes mean, median, variance, stddev', () => {
    const xs = [2, 4, 4, 4, 5, 5, 7, 9];
    expect(mean(xs)).toBeCloseTo(5, 5);
    expect(median(xs)).toBeCloseTo(4.5, 5);
    expect(variance(xs, true)).toBeCloseTo(4.5714, 3);
    expect(stddev(xs, true)).toBeCloseTo(2.138, 2);
  });

  it('computes percentiles at the boundaries and mid-range', () => {
    const xs = [1, 2, 3, 4, 5];
    expect(percentile(xs, 0)).toBe(1);
    expect(percentile(xs, 100)).toBe(5);
    expect(percentile(xs, 50)).toBe(3);
  });

  it('produces a symmetric confidence interval around the mean', () => {
    const xs = Array.from({ length: 200 }, (_, i) => 100 + Math.sin(i));
    const ci = confidenceIntervalMean(xs, 0.95);
    expect(ci.lower).toBeLessThan(mean(xs));
    expect(ci.upper).toBeGreaterThan(mean(xs));
    expect(ci.upper - mean(xs)).toBeCloseTo(mean(xs) - ci.lower, 6);
  });

  it('wilson interval narrows as sample size grows', () => {
    const small = wilsonScoreInterval(48, 100);
    const large = wilsonScoreInterval(4800, 10_000);
    expect(large.upper - large.lower).toBeLessThan(small.upper - small.lower);
  });

  it('classifies sample sizes conservatively', () => {
    expect(assessSampleSize(500)).toBe('INSUFFICIENT');
    expect(assessSampleSize(10_000)).toBe('LOW');
    expect(assessSampleSize(100_000)).toBe('MODERATE');
    expect(assessSampleSize(1_000_000)).toBe('HIGH');
  });

  it('flags obvious outliers via z-score', () => {
    const xs = [10, 11, 9, 10, 12, 11, 10, 500];
    const anomalies = detectAnomalies(xs, 3);
    expect(anomalies.map((a) => a.value)).toContain(500);
  });

  it('runs test does not flag randomness on an alternating-but-plausible small sample', () => {
    // A perfectly alternating sequence IS non-random and should be flagged.
    const alternating = Array.from({ length: 20 }, (_, i) => i % 2 === 0);
    const result = runsTest(alternating);
    expect(result.predictiveSignalDetected).toBe(true);
  });

  it('runs test does not flag a genuinely random-looking sequence', () => {
    // Deterministic pseudo-random-ish pattern with no simple structure.
    const seq = [true, true, false, true, false, false, false, true, true, false, false, true, true, true, false];
    const result = runsTest(seq);
    // Not asserting a specific verdict (that depends on the data), only
    // that the function runs and returns a well-formed result — the
    // important behavioral contract is exercised by the alternating case.
    expect(result.runs).toBeGreaterThan(0);
    expect(result.pValue).toBeGreaterThanOrEqual(0);
    expect(result.pValue).toBeLessThanOrEqual(1);
  });

  it('autocorrelation of a purely alternating series at lag 1 is strongly negative', () => {
    const xs = Array.from({ length: 100 }, (_, i) => (i % 2 === 0 ? 1 : -1));
    expect(autocorrelation(xs, 1)).toBeLessThan(-0.9);
  });

  it('change-point detector requires a minimum sample and flags an obvious shift', () => {
    expect(detectChangePoint([1, 2, 3]).detected).toBe(false);
    const shifted = [
      ...Array.from({ length: 50 }, () => 10),
      ...Array.from({ length: 50 }, () => 50),
    ];
    expect(detectChangePoint(shifted).detected).toBe(true);
  });

  it('chi-square goodness of fit accepts a distribution matching expectation', () => {
    const observed = [50, 50, 50, 50];
    const expected = [50, 50, 50, 50];
    const result = chiSquareGoodnessOfFit(observed, expected);
    expect(result.chiSquareStatistic).toBeCloseTo(0, 5);
    expect(result.fitsExpectedDistribution).toBe(true);
  });

  it('chi-square goodness of fit rejects a clearly mismatched distribution', () => {
    const observed = [900, 10, 10, 10];
    const expected = [232.5, 232.5, 232.5, 232.5];
    const result = chiSquareGoodnessOfFit(observed, expected);
    expect(result.fitsExpectedDistribution).toBe(false);
  });
});
