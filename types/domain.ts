/**
 * Shared domain types for the Casino Intelligence / Risk / Strategy layer.
 * Mirrors the Prisma schema's shape but stays decoupled from it so
 * engines/services never import generated Prisma types directly — keeps
 * the quant core portable (and Capacitor/mobile-shell-safe).
 */

export type GameCategory =
  | 'SLOT'
  | 'CRASH'
  | 'LIVE_CASINO'
  | 'ROULETTE'
  | 'BLACKJACK'
  | 'BACCARAT'
  | 'GAME_SHOW'
  | 'OTHER';

export type Volatility = 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';

export type RiskProfileType = 'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE';

export type DataQuality = 'INSUFFICIENT' | 'LOW' | 'MODERATE' | 'HIGH';

export interface GameRoundModel {
  /** Probability that a single round produces a non-zero payout. */
  hitFrequency: number;
  /** Declared/theoretical RTP, e.g. 0.965. */
  theoreticalRtp: number;
  volatility: Volatility;
}

export interface GameSummary {
  gameId: string;
  gameName: string;
  provider: string;
  category: GameCategory;
  roundModel: GameRoundModel;
  dataQuality: DataQuality;
  dataSource: string;
  dataTimestamp: string; // ISO timestamp
  isSimulated: boolean;
}

export interface RiskLimits {
  startingBankroll: number; // major currency units
  target: number;
  maxLoss: number; // absolute amount the user is willing to lose
  riskProfile: RiskProfileType;
  maxSessionRounds?: number;
}

export const RISK_PROFILE_RUIN_TOLERANCE: Record<RiskProfileType, number> = {
  CONSERVATIVE: 0.15,
  BALANCED: 0.3,
  AGGRESSIVE: 0.5,
};

export const VOLATILITY_COEFFICIENT_OF_VARIATION: Record<Volatility, number> = {
  LOW: 0.6,
  MEDIUM: 1.4,
  HIGH: 2.6,
  VERY_HIGH: 4.5,
};

export interface StrategyStep {
  label: string; // e.g. "Strategy A"
  game: GameSummary;
  stake: number; // stake per round in major currency units
}

export interface StrategyPathMetrics {
  probabilityOfReachingTarget: number;
  probabilityOfExceedingMaxLoss: number;
  expectedValue: number;
  expectedReturn: number;
  volatility: number; // stddev of simulated outcomes
  variance: number;
  riskOfRuin: number;
  expectedDrawdown: number;
  steps: number;
  dataQuality: DataQuality;
  modelConfidence: 'LOW' | 'MEDIUM' | 'HIGH';
}

export interface StrategyPath {
  id: string;
  label: string; // "PATH A"
  steps: StrategyStep[];
  metrics: StrategyPathMetrics;
  isNoPlay: false;
  rejectedByRiskGuard?: { reason: string };
}

export interface NoPlayPath {
  id: 'no-play';
  label: 'NO PLAY';
  isNoPlay: true;
  reason: string;
}

export type EvaluatedPath = StrategyPath | NoPlayPath;
