/**
 * Provider Abstraction (MASTER PROMPT §16, §20).
 *
 * Every external data source — casino, sports, or general public data —
 * is accessed only through these interfaces. Nothing above this layer may
 * import a vendor SDK or hit a vendor URL directly. An adapter that has no
 * legitimate connected source must return a NOT_SUPPORTED / not-configured
 * result — it must never fabricate data.
 *
 * Compliance boundary: adapters MUST NOT bypass CAPTCHAs, authentication,
 * anti-bot protections, rate limits, geo-restrictions, or access controls,
 * and MUST NOT reverse-engineer private operator endpoints (§16).
 */
import type { GameCategory, GameSummary } from '@/types/domain';

export type ProviderStatus = 'CONNECTED' | 'NOT_CONFIGURED' | 'ERROR';

export interface ProviderHealth {
  providerKey: string;
  status: ProviderStatus;
  lastSync: string | null; // ISO timestamp
  detail?: string;
}

export interface GameRules {
  gameId: string;
  summary: string;
  paylines?: number;
  maxWinMultiplier?: number;
  sourceUrl?: string;
}

export interface GameRoundRecord {
  roundId: string;
  timestamp: string;
  wager: number;
  payout: number;
  isSimulated: boolean;
}

export interface HistoricalRoundsQuery {
  gameId: string;
  limit: number;
  since?: string;
}

export interface HistoricalRoundsResult {
  rounds: GameRoundRecord[];
  totalWagered: number;
  totalPaidOut: number;
  isSimulated: boolean;
}

/** Sentinel returned instead of throwing, so callers render an honest empty state. */
export const NOT_SUPPORTED = 'NOT_SUPPORTED' as const;
export type NotSupported = typeof NOT_SUPPORTED;

export interface CasinoDataProvider {
  readonly key: string;
  health(): Promise<ProviderHealth>;
  getGames(filter?: { category?: GameCategory }): Promise<GameSummary[] | NotSupported>;
  getGameMetadata(gameId: string): Promise<GameSummary | null | NotSupported>;
  getGameRules(gameId: string): Promise<GameRules | null | NotSupported>;
  getHistoricalRounds(query: HistoricalRoundsQuery): Promise<HistoricalRoundsResult | NotSupported>;
  /** Live round feed — returns NOT_SUPPORTED until a real streaming source is connected. */
  getLiveRounds(gameId: string): Promise<NotSupported>;
}

export interface OddsMarket {
  marketId: string;
  eventName: string;
  selection: string;
  decimalOdds: number;
  operator: string;
  timestamp: string;
}

export interface SportsDataProvider {
  readonly key: string;
  health(): Promise<ProviderHealth>;
  getOddsMarkets(): Promise<OddsMarket[] | NotSupported>;
}

export interface PublicDataRecord {
  topic: string;
  content: string;
  sourceUrl: string;
  retrievedAt: string;
}

export interface PublicDataProvider {
  readonly key: string;
  health(): Promise<ProviderHealth>;
  getPublicRecord(topic: string): Promise<PublicDataRecord | null | NotSupported>;
}
