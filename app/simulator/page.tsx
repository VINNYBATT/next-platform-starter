'use client';

import { useEffect, useState } from 'react';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ErrorState } from '@/components/ui/EmptyState';
import type { SessionSimulationResult } from '@/engines/montecarlo';

interface GameOption {
  gameId: string;
  gameName: string;
}

export default function SimulatorPage() {
  const [games, setGames] = useState<GameOption[]>([]);
  const [gameId, setGameId] = useState('');
  const [bankroll, setBankroll] = useState(100);
  const [stake, setStake] = useState(2);
  const [target, setTarget] = useState(150);
  const [maxLoss, setMaxLoss] = useState(15);
  const [simulations, setSimulations] = useState(10_000);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SessionSimulationResult | null>(null);

  useEffect(() => {
    fetch('/api/scanner')
      .then((res) => res.json())
      .then((data) => {
        const opts = (data.entries ?? []).map((e: { game: GameOption }) => e.game);
        setGames(opts);
        if (opts[0]) setGameId(opts[0].gameId);
      })
      .catch(() => setError('Could not load games.'));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId, startingBankroll: bankroll, stakePerRound: stake, target, maxLoss, simulations }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? data.error ?? 'Simulation failed.');
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Monte Carlo"
        title="Session Simulator"
        description="Runs thousands of simulated sessions under your limits. Results are a simulation, never a guarantee or a prediction of your actual session."
      />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="game">Game</Label>
                <Select id="game" value={gameId} onChange={(e) => setGameId(e.target.value)}>
                  {games.map((g) => (
                    <option key={g.gameId} value={g.gameId}>
                      {g.gameName}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="bankroll">Starting bankroll</Label>
                <Input id="bankroll" type="number" min={1} value={bankroll} onChange={(e) => setBankroll(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="stake">Stake per round</Label>
                <Input id="stake" type="number" min={0.1} step={0.1} value={stake} onChange={(e) => setStake(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="target">Target</Label>
                <Input id="target" type="number" min={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="maxLoss">Maximum loss</Label>
                <Input id="maxLoss" type="number" min={1} value={maxLoss} onChange={(e) => setMaxLoss(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="simulations">Number of simulations</Label>
                <Select id="simulations" value={simulations} onChange={(e) => setSimulations(Number(e.target.value))}>
                  <option value={1000}>1,000</option>
                  <option value={10000}>10,000</option>
                  <option value={100000}>100,000</option>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={loading || !gameId}>
                {loading ? 'Simulating…' : 'Run simulation'}
              </Button>
            </form>
          </Card>

          <div>
            {error && <ErrorState title="Simulation failed" description={error} />}
            {result && (
              <Card>
                <div className="mb-4 flex items-center justify-between">
                  <CardTitle>Results</CardTitle>
                  <Badge tone="caution">SIMULATION — NOT A GUARANTEE</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <Metric label="Target reached" value={`${result.targetReachedPct.toFixed(1)}%`} />
                  <Metric label="Max loss hit" value={`${result.maxLossHitPct.toFixed(1)}%`} />
                  <Metric label="Bankrupt" value={`${result.bankruptPct.toFixed(1)}%`} />
                  <Metric label="Average result" value={result.averageResult.toFixed(2)} />
                  <Metric label="Median result" value={result.medianResult.toFixed(2)} />
                  <Metric label="Avg. max drawdown" value={result.averageMaxDrawdown.toFixed(2)} />
                  <Metric label="P10 result" value={result.p10Result.toFixed(2)} />
                  <Metric label="P90 result" value={result.p90Result.toFixed(2)} />
                  <Metric label="Avg. rounds played" value={result.averageRoundsPlayed.toFixed(0)} />
                </div>
                <p className="mt-4 text-xs text-ink-faint">
                  Based on {result.simulations.toLocaleString()} simulated sessions. This does not predict what will
                  happen in any single real session.
                </p>
              </Card>
            )}
          </div>
        </div>
      </PageBody>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="tabular-nums text-lg font-bold text-ink">{value}</p>
    </div>
  );
}
