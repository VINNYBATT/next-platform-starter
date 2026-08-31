/**
 * Play Planner service (MASTER PROMPT §4).
 *
 * Builds several candidate multi-step paths from the games available for
 * the requested category, then hands them to the Other Side Strategy
 * Engine for evaluation, ranking, and Risk Guard filtering. A NO PLAY
 * option always ships in the result.
 */
import { getCasinoDataProvider } from '@/providers/registry';
import { evaluateStrategyPaths, type CandidatePath } from '@/engines/strategyEngine';
import { buildStopConditions } from '@/engines/riskGuard';
import type { EvaluatedPath, GameCategory, RiskLimits } from '@/types/domain';

export interface PlayPlannerRequest extends RiskLimits {
  category: GameCategory;
}

export interface PlayPlannerResult {
  paths: EvaluatedPath[];
  stopConditions: ReturnType<typeof buildStopConditions>;
  isSimulated: boolean;
}

export async function buildPlayPlan(request: PlayPlannerRequest): Promise<PlayPlannerResult> {
  const provider = getCasinoDataProvider();
  const gamesResult = await provider.getGames({ category: request.category });
  const games = gamesResult === 'NOT_SUPPORTED' ? [] : gamesResult;

  // Conservative stake sizing: ~2% of bankroll per round, floor of 1 unit.
  const stake = Math.max(1, Math.round(request.startingBankroll * 0.02 * 100) / 100);

  const candidates: CandidatePath[] = [];

  games.slice(0, 3).forEach((game, idx) => {
    candidates.push({
      id: `single-${game.gameId}`,
      label: `PATH ${String.fromCharCode(65 + idx)}`,
      steps: [{ label: 'Strategy A', game, stake }],
    });
  });

  if (games.length >= 2) {
    candidates.push({
      id: `multi-${games[0]!.gameId}-${games[1]!.gameId}`,
      label: `PATH ${String.fromCharCode(65 + candidates.length)}`,
      steps: [
        { label: 'Strategy A', game: games[0]!, stake },
        { label: 'Strategy B', game: games[1]!, stake },
      ],
    });
  }

  const paths = evaluateStrategyPaths(candidates, request);

  return {
    paths,
    stopConditions: buildStopConditions(request),
    isSimulated: games.some((g) => g.isSimulated),
  };
}
