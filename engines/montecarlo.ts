/**
 * Session Simulator / Monte Carlo engine (MASTER PROMPT §12).
 *
 * Every result from this module MUST be presented to the user labeled
 * "SIMULATION — NOT A GUARANTEE" and must never be shown as a prediction of
 * an actual session (see components/ui/SimulationLabel + services/simulator).
 *
 * Round-outcome model: a hit occurs with probability `hitFrequency`; when
 * it does, the payout multiplier is drawn from a lognormal distribution
 * whose mean is calibrated so that, in expectation, hitFrequency × mean
 * multiplier == theoreticalRtp. Volatility tier controls the multiplier's
 * coefficient of variation. This is a deliberately simple, disclosed model
 * — not a reverse-engineered replica of any specific game's real math.
 */
import { createSeededRandom } from './math';
import { computeMaxDrawdown } from './riskOfRuin';
import { mean, median, percentile } from './statistics';
import {
  VOLATILITY_COEFFICIENT_OF_VARIATION,
  type GameRoundModel,
} from '@/types/domain';

export interface SessionSimulationInput {
  startingBankroll: number;
  stakePerRound: number;
  target: number;
  maxLoss: number;
  roundModel: GameRoundModel;
  maxRounds?: number;
  simulations?: number;
  seed?: number;
}

export interface SessionSimulationResult {
  simulations: number;
  targetReachedPct: number;
  maxLossHitPct: number;
  bankruptPct: number;
  averageResult: number;
  medianResult: number;
  averageMaxDrawdown: number;
  p10Result: number;
  p90Result: number;
  averageRoundsPlayed: number;
  isSimulation: true;
}

function boxMuller(rng: () => number): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = rng();
  while (v === 0) v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function drawWinMultiplier(meanMultiplier: number, cv: number, rng: () => number): number {
  const sigma = Math.sqrt(Math.log(1 + cv * cv));
  const mu = Math.log(meanMultiplier) - (sigma * sigma) / 2;
  return Math.exp(mu + sigma * boxMuller(rng));
}

function simulateOneSession(input: Required<Omit<SessionSimulationInput, 'seed'>>, rng: () => number) {
  const { startingBankroll, stakePerRound, target, maxLoss, roundModel, maxRounds } = input;
  const meanMultiplierOnHit = roundModel.theoreticalRtp / roundModel.hitFrequency;
  const cv = VOLATILITY_COEFFICIENT_OF_VARIATION[roundModel.volatility];
  const lossFloor = startingBankroll - maxLoss;

  let bankroll = startingBankroll;
  const equityCurve = [bankroll];
  let rounds = 0;
  let targetReached = false;
  let maxLossHit = false;

  for (; rounds < maxRounds; rounds++) {
    if (bankroll < stakePerRound) break;
    const hit = rng() < roundModel.hitFrequency;
    bankroll -= stakePerRound;
    if (hit) {
      bankroll += stakePerRound * drawWinMultiplier(meanMultiplierOnHit, cv, rng);
    }
    equityCurve.push(bankroll);

    if (bankroll >= target) {
      targetReached = true;
      break;
    }
    if (bankroll <= lossFloor) {
      maxLossHit = true;
      break;
    }
  }

  const { maxDrawdown } = computeMaxDrawdown(equityCurve);
  return {
    finalBankroll: bankroll,
    netResult: bankroll - startingBankroll,
    targetReached,
    maxLossHit,
    bankrupt: bankroll <= 0,
    maxDrawdown,
    roundsPlayed: rounds,
  };
}

export function runSessionSimulation(input: SessionSimulationInput): SessionSimulationResult {
  const simulations = input.simulations ?? 10_000;
  const maxRounds = input.maxRounds ?? 500;
  const rng = createSeededRandom(input.seed ?? 42);

  const normalized: Required<Omit<SessionSimulationInput, 'seed'>> = {
    startingBankroll: input.startingBankroll,
    stakePerRound: input.stakePerRound,
    target: input.target,
    maxLoss: input.maxLoss,
    roundModel: input.roundModel,
    maxRounds,
    simulations,
  };

  const results = Array.from({ length: simulations }, () => simulateOneSession(normalized, rng));

  const netResults = results.map((r) => r.netResult);
  const drawdowns = results.map((r) => r.maxDrawdown);
  const roundsPlayed = results.map((r) => r.roundsPlayed);

  return {
    simulations,
    targetReachedPct: (results.filter((r) => r.targetReached).length / simulations) * 100,
    maxLossHitPct: (results.filter((r) => r.maxLossHit).length / simulations) * 100,
    bankruptPct: (results.filter((r) => r.bankrupt).length / simulations) * 100,
    averageResult: mean(netResults),
    medianResult: median(netResults),
    averageMaxDrawdown: mean(drawdowns),
    p10Result: percentile(netResults, 10),
    p90Result: percentile(netResults, 90),
    averageRoundsPlayed: mean(roundsPlayed),
    isSimulation: true,
  };
}
