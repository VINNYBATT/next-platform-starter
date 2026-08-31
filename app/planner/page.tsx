'use client';

import { useState } from 'react';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select, FieldHint } from '@/components/ui/Input';
import { EmptyState, ErrorState } from '@/components/ui/EmptyState';
import { ConfidenceBadge, DataQualityBadge, DemoDataBadge } from '@/components/ui/DomainBadges';
import { NoPlayCallout } from '@/components/rg/ResponsibleGamblingBanner';
import { AnalysisSequence } from '@/components/planner/AnalysisSequence';
import { Badge } from '@/components/ui/Badge';
import { formatPercent } from '@/lib/utils';
import type { EvaluatedPath } from '@/types/domain';

interface PlannerResponse {
  paths: EvaluatedPath[];
  stopConditions: { code: string; description: string }[];
  isSimulated: boolean;
}

const CATEGORIES = ['SLOT', 'CRASH', 'LIVE_CASINO', 'ROULETTE', 'BLACKJACK', 'BACCARAT', 'GAME_SHOW'] as const;

export default function PlayPlannerPage() {
  const [bankroll, setBankroll] = useState(100);
  const [casino, setCasino] = useState('');
  const [target, setTarget] = useState(150);
  const [maxLoss, setMaxLoss] = useState(15);
  const [riskProfile, setRiskProfile] = useState<'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE'>('CONSERVATIVE');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('SLOT');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PlannerResponse | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startingBankroll: bankroll,
          target,
          maxLoss,
          riskProfile,
          category,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? data.error ?? 'Could not build a plan.');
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
        eyebrow="Core feature"
        title="Play Planner"
        description="We evaluate multiple possible paths against your limits — not a single pick. Every plan ships with an honest NO PLAY option."
      />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="bankroll">Bankroll</Label>
                <Input
                  id="bankroll"
                  type="number"
                  min={1}
                  value={bankroll}
                  onChange={(e) => setBankroll(Number(e.target.value))}
                  required
                />
              </div>
              <div>
                <Label htmlFor="casino">Casino / operator</Label>
                <Input id="casino" value={casino} onChange={(e) => setCasino(e.target.value)} placeholder="e.g. Blaze" />
                <FieldHint>Informational — operator-specific data feeds are not connected yet.</FieldHint>
              </div>
              <div>
                <Label htmlFor="target">Goal</Label>
                <Input id="target" type="number" min={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} required />
              </div>
              <div>
                <Label htmlFor="maxLoss">Maximum acceptable loss</Label>
                <Input id="maxLoss" type="number" min={1} value={maxLoss} onChange={(e) => setMaxLoss(Number(e.target.value))} required />
              </div>
              <div>
                <Label htmlFor="riskProfile">Risk profile</Label>
                <Select id="riskProfile" value={riskProfile} onChange={(e) => setRiskProfile(e.target.value as typeof riskProfile)}>
                  <option value="CONSERVATIVE">Conservative</option>
                  <option value="BALANCED">Balanced</option>
                  <option value="AGGRESSIVE">Aggressive</option>
                </Select>
              </div>
              <div>
                <Label htmlFor="category">Game category</Label>
                <Select id="category" value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c.replace('_', ' ')}
                    </option>
                  ))}
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Analyzing…' : 'Analyze plan'}
              </Button>
            </form>
          </Card>

          <div>
            <AnalysisSequence active={loading} />

            {!loading && error && <ErrorState title="Could not build a plan" description={error} />}

            {!loading && !result && !error && (
              <EmptyState
                title="No plan analyzed yet"
                description="Fill in your bankroll and limits, then run the analysis. The system may return a NO PLAY recommendation — that is a valid, successful outcome."
              />
            )}

            {result && (
              <div className="space-y-4">
                {result.isSimulated && (
                  <div className="flex justify-end">
                    <DemoDataBadge />
                  </div>
                )}
                {result.paths.map((path) =>
                  path.isNoPlay ? (
                    <NoPlayCallout key="no-play" reason={path.reason} />
                  ) : (
                    <PathCard key={path.id} path={path} />
                  ),
                )}

                <Card>
                  <CardTitle className="mb-2">Stop conditions</CardTitle>
                  <ul className="space-y-1.5 text-sm text-ink-muted">
                    {result.stopConditions.map((sc) => (
                      <li key={sc.code} className="font-mono text-xs tracking-tight">{sc.description}</li>
                    ))}
                  </ul>
                </Card>
              </div>
            )}
          </div>
        </div>
      </PageBody>
    </div>
  );
}

function PathCard({ path }: { path: Extract<EvaluatedPath, { isNoPlay: false }> }) {
  const rejected = !!path.rejectedByRiskGuard;
  return (
    <Card className={rejected ? 'opacity-60' : undefined}>
      <CardHeader>
        <div>
          <CardTitle>{path.label}</CardTitle>
          <CardDescription>
            {path.steps.map((s) => s.game.gameName).join(' → ')}
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <ConfidenceBadge level={path.metrics.modelConfidence} />
          <DataQualityBadge quality={path.metrics.dataQuality} />
        </div>
      </CardHeader>

      {rejected && (
        <div className="mb-3">
          <Badge tone="danger">{path.rejectedByRiskGuard!.reason}</Badge>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Metric label="P(reach target)" value={formatPercent(path.metrics.probabilityOfReachingTarget)} />
        <Metric label="P(exceed max loss)" value={formatPercent(path.metrics.probabilityOfExceedingMaxLoss)} />
        <Metric label="Risk of ruin" value={formatPercent(path.metrics.riskOfRuin)} />
        <Metric label="Expected value" value={path.metrics.expectedValue.toFixed(2)} />
        <Metric label="Expected return" value={formatPercent(path.metrics.expectedReturn)} />
        <Metric label="Volatility" value={path.metrics.volatility.toFixed(2)} />
        <Metric label="Expected drawdown" value={path.metrics.expectedDrawdown.toFixed(2)} />
        <Metric label="Steps" value={String(path.metrics.steps)} />
      </div>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">{label}</p>
      <p className="tabular-nums font-medium text-ink">{value}</p>
    </div>
  );
}
