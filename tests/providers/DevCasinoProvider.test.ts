import { describe, expect, it } from 'vitest';
import { DevCasinoProvider } from '@/providers/dev/DevCasinoProvider';
import type { CasinoDataProvider } from '@/providers/types';

describe('DevCasinoProvider (provider adapter)', () => {
  // Typed against the interface, like every real caller (see providers/registry.ts) —
  // this is what makes the NOT_SUPPORTED-sentinel checks below type-check meaningfully.
  const provider: CasinoDataProvider = new DevCasinoProvider();

  it('reports CONNECTED health but is explicit it is synthetic', async () => {
    const health = await provider.health();
    expect(health.status).toBe('CONNECTED');
    expect(health.detail).toMatch(/synthetic/i);
  });

  it('every returned game is marked isSimulated', async () => {
    const games = await provider.getGames();
    expect(games).not.toBe('NOT_SUPPORTED');
    if (games !== 'NOT_SUPPORTED') {
      expect(games.length).toBeGreaterThan(0);
      for (const game of games) expect(game.isSimulated).toBe(true);
    }
  });

  it('filters by category', async () => {
    const games = await provider.getGames({ category: 'CRASH' });
    expect(games).not.toBe('NOT_SUPPORTED');
    if (games !== 'NOT_SUPPORTED') {
      for (const game of games) expect(game.category).toBe('CRASH');
    }
  });

  it('returns null metadata for an unknown game rather than fabricating one', async () => {
    const metadata = await provider.getGameMetadata('does-not-exist');
    expect(metadata).toBeNull();
  });

  it('generates deterministic historical rounds for the same game', async () => {
    const a = await provider.getHistoricalRounds({ gameId: 'sweet-bonanza', limit: 500 });
    const b = await provider.getHistoricalRounds({ gameId: 'sweet-bonanza', limit: 500 });
    expect(a).not.toBe('NOT_SUPPORTED');
    expect(b).not.toBe('NOT_SUPPORTED');
    if (a !== 'NOT_SUPPORTED' && b !== 'NOT_SUPPORTED') {
      expect(a.totalWagered).toBeCloseTo(b.totalWagered, 6);
      expect(a.totalPaidOut).toBeCloseTo(b.totalPaidOut, 6);
      expect(a.isSimulated).toBe(true);
    }
  });

  it('generated round history stays anchored to the declared theoretical RTP at scale', async () => {
    // Regression test: an earlier payout-multiplier distribution had a mean
    // of 1.2 instead of 1.0, which silently inflated observed RTP ~20%
    // above theoretical on every game. At 200k rounds the synthetic
    // generator's observed RTP should track theoretical RTP closely.
    for (const gameId of ['sweet-bonanza', 'lightning-roulette', 'european-blackjack']) {
      const game = await provider.getGameMetadata(gameId);
      expect(game).not.toBeNull();
      expect(game).not.toBe('NOT_SUPPORTED');
      if (!game || game === 'NOT_SUPPORTED') continue;

      const result = await provider.getHistoricalRounds({ gameId, limit: 200_000 });
      expect(result).not.toBe('NOT_SUPPORTED');
      if (result === 'NOT_SUPPORTED') continue;

      const observedRtp = result.totalPaidOut / result.totalWagered;
      expect(observedRtp).toBeGreaterThan(0);
      expect(Math.abs(observedRtp - game.roundModel.theoreticalRtp)).toBeLessThan(0.05);
    }
  });

  it('live rounds are explicitly NOT_SUPPORTED, never fabricated', async () => {
    const live = await provider.getLiveRounds('sweet-bonanza');
    expect(live).toBe('NOT_SUPPORTED');
  });
});
