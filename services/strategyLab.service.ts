/**
 * Strategy Lab (MASTER PROMPT §6).
 *
 * Compares available strategies for one game (normal spin vs. feature buys
 * / stake variants) and always separates THEORETICAL / OBSERVED /
 * ESTIMATED RTP so they're never conflated.
 */
import { getCasinoDataProvider } from '@/providers/registry';
import { computeRtp, type RtpResult } from '@/engines/rtp';
import type { GameSummary } from '@/types/domain';

export interface StrategyLabVariant {
  label: string; // "Normal Spin", "Feature Buy A", ...
  stakeMultiplier: number;
  rtp: RtpResult;
}

export interface StrategyLabResult {
  game: GameSummary;
  variants: StrategyLabVariant[];
  isSimulated: boolean;
}

export async function loadStrategyLab(gameId: string): Promise<StrategyLabResult | null> {
  const provider = getCasinoDataProvider();
  const game = await provider.getGameMetadata(gameId);
  if (!game || game === 'NOT_SUPPORTED') return null;

  const baseRounds = await provider.getHistoricalRounds({ gameId, limit: 20_000 });
  const rounds = baseRounds === 'NOT_SUPPORTED' ? null : baseRounds;

  const normalSpin: StrategyLabVariant = {
    label: 'Normal Spin',
    stakeMultiplier: 1,
    rtp: computeRtp({
      theoreticalRtp: game.roundModel.theoreticalRtp,
      totalWagered: rounds?.totalWagered ?? 0,
      totalPaidOut: rounds?.totalPaidOut ?? 0,
      roundsAnalyzed: rounds?.rounds.length ?? 0,
      dataSourceReliability: 'UNVERIFIED',
      dataCompleteness: 0.5,
    }),
  };

  // Feature-buy variants: in the absence of a connected feature-purchase
  // data source, we do NOT invent an observed RTP for them — a higher
  // stake multiplier must never be presented as implying a higher RTP
  // (§6). Only the theoretical figure is shown, with an honest zero
  // sample size.
  const featureBuyVariants: StrategyLabVariant[] =
    game.category === 'SLOT'
      ? [
          {
            label: 'Feature Buy A (Bonus Round)',
            stakeMultiplier: 100,
            rtp: computeRtp({
              theoreticalRtp: game.roundModel.theoreticalRtp,
              totalWagered: 0,
              totalPaidOut: 0,
              roundsAnalyzed: 0,
              dataSourceReliability: 'UNVERIFIED',
              dataCompleteness: 0,
            }),
          },
        ]
      : [];

  return {
    game,
    variants: [normalSpin, ...featureBuyVariants],
    isSimulated: rounds?.isSimulated ?? true,
  };
}
