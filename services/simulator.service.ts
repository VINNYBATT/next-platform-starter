/**
 * Session Simulator service (MASTER PROMPT §12) — thin wrapper around the
 * Monte Carlo engine that resolves the round model from the provider layer.
 */
import { getCasinoDataProvider } from '@/providers/registry';
import { runSessionSimulation, type SessionSimulationResult } from '@/engines/montecarlo';

export interface RunSimulationRequest {
  gameId: string;
  startingBankroll: number;
  stakePerRound: number;
  target: number;
  maxLoss: number;
  simulations?: number;
  seed?: number;
}

export async function runSimulationForGame(
  request: RunSimulationRequest,
): Promise<SessionSimulationResult | null> {
  const provider = getCasinoDataProvider();
  const game = await provider.getGameMetadata(request.gameId);
  if (!game || game === 'NOT_SUPPORTED') return null;

  return runSessionSimulation({
    startingBankroll: request.startingBankroll,
    stakePerRound: request.stakePerRound,
    target: request.target,
    maxLoss: request.maxLoss,
    roundModel: game.roundModel,
    simulations: request.simulations,
    seed: request.seed,
  });
}
