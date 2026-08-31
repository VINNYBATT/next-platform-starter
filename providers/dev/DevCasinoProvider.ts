import { createSeededRandom } from '@/engines/math';
import type {
  CasinoDataProvider,
  GameRoundRecord,
  GameRules,
  HistoricalRoundsQuery,
  HistoricalRoundsResult,
  NotSupported,
  ProviderHealth,
} from '../types';
import { NOT_SUPPORTED } from '../types';
import { DEV_GAMES } from './seedGames';
import type { GameCategory, GameSummary } from '@/types/domain';

/**
 * Clearly-labeled synthetic development provider (MASTER PROMPT §43, §45).
 * Generates deterministic synthetic round history so the UI has something
 * real to render offline, without ever claiming it is live operator data.
 * All output carries `isSimulated: true`.
 */
export class DevCasinoProvider implements CasinoDataProvider {
  readonly key = 'dev';

  async health(): Promise<ProviderHealth> {
    return {
      providerKey: this.key,
      status: 'CONNECTED',
      lastSync: new Date().toISOString(),
      detail: 'Development synthetic data source — not a live or licensed feed.',
    };
  }

  async getGames(filter?: { category?: GameCategory }): Promise<GameSummary[]> {
    if (!filter?.category) return DEV_GAMES;
    return DEV_GAMES.filter((g) => g.category === filter.category);
  }

  async getGameMetadata(gameId: string): Promise<GameSummary | null> {
    return DEV_GAMES.find((g) => g.gameId === gameId) ?? null;
  }

  async getGameRules(gameId: string): Promise<GameRules | null> {
    const game = DEV_GAMES.find((g) => g.gameId === gameId);
    if (!game) return null;
    return {
      gameId,
      summary: `${game.gameName} is a ${game.category.toLowerCase().replace('_', ' ')} title from ${game.provider}. Rules text is illustrative development content, not sourced from the provider's official documentation.`,
      maxWinMultiplier: game.category === 'SLOT' ? 5000 : undefined,
    };
  }

  async getHistoricalRounds(query: HistoricalRoundsQuery): Promise<HistoricalRoundsResult> {
    const game = DEV_GAMES.find((g) => g.gameId === query.gameId);
    if (!game) return { rounds: [], totalWagered: 0, totalPaidOut: 0, isSimulated: true };

    const rng = createSeededRandom(hashSeed(query.gameId));
    const stake = 1;
    const rounds: GameRoundRecord[] = [];
    let totalWagered = 0;
    let totalPaidOut = 0;
    const meanMultiplierOnHit = game.roundModel.theoreticalRtp / game.roundModel.hitFrequency;

    for (let i = 0; i < query.limit; i++) {
      const hit = rng() < game.roundModel.hitFrequency;
      // Random factor centered on 1.0 (range [0.5, 1.5]) so E[payout] stays
      // anchored to theoreticalRtp — a previous [0.4, 2.0] range (mean 1.2)
      // silently inflated observed RTP above theoretical on every run.
      const payout = hit ? stake * meanMultiplierOnHit * (0.5 + rng()) : 0;
      totalWagered += stake;
      totalPaidOut += payout;
      rounds.push({
        roundId: `dev_${query.gameId}_${i}`,
        timestamp: new Date(Date.now() - (query.limit - i) * 1000).toISOString(),
        wager: stake,
        payout,
        isSimulated: true,
      });
    }

    return { rounds, totalWagered, totalPaidOut, isSimulated: true };
  }

  async getLiveRounds(): Promise<NotSupported> {
    return NOT_SUPPORTED;
  }
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
