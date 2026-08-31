/**
 * Casino Scanner / Opportunity Scanner (MASTER PROMPT §32-33).
 *
 * Ranks available games by data quality, house edge, volatility and model
 * confidence — never by theoretical payout alone — and applies the
 * NO EDGE DETECTED filter so games without a statistically meaningful,
 * confidently-measured edge are labeled honestly instead of hyped.
 */
import { getCasinoDataProvider } from '@/providers/registry';
import { computeRtp } from '@/engines/rtp';
import { classifyEdge, type EdgeClassification } from '@/engines/ev';
import type { GameCategory, GameSummary } from '@/types/domain';
import type { ConfidenceLevel } from '@/engines/confidence';

export interface ScannerEntry {
  game: GameSummary;
  observedRtp: number | null;
  houseEdge: number;
  confidence: ConfidenceLevel;
  edgeClassification: EdgeClassification;
  roundsAnalyzed: number;
  score: number;
}

export interface ScannerResult {
  entries: ScannerEntry[];
  anyOpportunityFound: boolean;
  generatedAt: string;
  isSimulated: boolean;
}

function rankScore(entry: Omit<ScannerEntry, 'score'>): number {
  const confidencePoints = { LOW: 0, MEDIUM: 1, HIGH: 2 }[entry.confidence];
  const edgePoints = { POSITIVE_EDGE: 2, NO_EDGE: 0, NEGATIVE_EDGE: -2 }[entry.edgeClassification];
  // Reward lower house edge and higher confidence; never reward volatility.
  return -entry.houseEdge * 10 + confidencePoints + edgePoints;
}

export async function runCasinoScanner(filter?: { category?: GameCategory }): Promise<ScannerResult> {
  const provider = getCasinoDataProvider();
  const games = await provider.getGames(filter);
  const list = games === 'NOT_SUPPORTED' ? [] : games;

  const entries: ScannerEntry[] = [];
  let anySimulated = false;

  for (const game of list) {
    const historical = await provider.getHistoricalRounds({ gameId: game.gameId, limit: 20_000 });
    const rounds = historical === 'NOT_SUPPORTED' ? null : historical;
    if (rounds?.isSimulated) anySimulated = true;

    const rtp = computeRtp({
      theoreticalRtp: game.roundModel.theoreticalRtp,
      totalWagered: rounds?.totalWagered ?? 0,
      totalPaidOut: rounds?.totalPaidOut ?? 0,
      roundsAnalyzed: rounds?.rounds.length ?? 0,
      dataSourceReliability: game.isSimulated ? 'UNVERIFIED' : 'PUBLIC',
      dataCompleteness: game.isSimulated ? 0.5 : 0.9,
    });

    const observedHouseEdge = rtp.observedHouseEdge ?? rtp.theoreticalHouseEdge;
    const edgeClassification = classifyEdge(
      rtp.theoreticalRtp - (rtp.observedRtp ?? rtp.theoreticalRtp),
      rtp.confidence.level,
    );

    const base = {
      game,
      observedRtp: rtp.observedRtp,
      houseEdge: observedHouseEdge,
      confidence: rtp.confidence.level,
      edgeClassification,
      roundsAnalyzed: rtp.roundsAnalyzed,
    };
    entries.push({ ...base, score: rankScore(base) });
  }

  entries.sort((a, b) => b.score - a.score);

  return {
    entries,
    anyOpportunityFound: entries.some((e) => e.edgeClassification === 'POSITIVE_EDGE'),
    generatedAt: new Date().toISOString(),
    isSimulated: anySimulated,
  };
}
