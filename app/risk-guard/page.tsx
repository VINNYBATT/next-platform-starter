'use client';

import { useState } from 'react';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input, Label, Select } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { ErrorState, EmptyState } from '@/components/ui/EmptyState';
import { formatPercent } from '@/lib/utils';
import { RISK_PROFILE_RUIN_TOLERANCE, type EvaluatedPath } from '@/types/domain';

export default function RiskGuardPage() {
  const [bankroll, setBankroll] = useState(100);
  const [maxSessionLoss, setMaxSessionLoss] = useState(15);
  const [target, setTarget] = useState(150);
  const [riskProfile, setRiskProfile] = useState<'CONSERVATIVE' | 'BALANCED' | 'AGGRESSIVE'>('CONSERVATIVE');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paths, setPaths] = useState<EvaluatedPath[] | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setPaths(null);
    try {
      const res = await fetch('/api/planner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          startingBankroll: bankroll,
          target,
          maxLoss: maxSessionLoss,
          riskProfile,
          category: 'SLOT',
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message ?? data.error ?? 'Could not evaluate limits.');
      setPaths(data.paths);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Protection layer"
        title="Risk Guard"
        description="Every strategy the system considers is checked against your limits here first. A strategy that would breach them is rejected — never silently loosened to fit."
      />
      <PageBody>
        <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
          <Card>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="bankroll">Starting bankroll</Label>
                <Input id="bankroll" type="number" min={1} value={bankroll} onChange={(e) => setBankroll(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="maxSessionLoss">Maximum session loss</Label>
                <Input id="maxSessionLoss" type="number" min={1} value={maxSessionLoss} onChange={(e) => setMaxSessionLoss(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="target">Target</Label>
                <Input id="target" type="number" min={1} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
              </div>
              <div>
                <Label htmlFor="riskProfile">Risk profile</Label>
                <Select id="riskProfile" value={riskProfile} onChange={(e) => setRiskProfile(e.target.value as typeof riskProfile)}>
                  <option value="CONSERVATIVE">Conservative — ruin ceiling {formatPercent(RISK_PROFILE_RUIN_TOLERANCE.CONSERVATIVE)}</option>
                  <option value="BALANCED">Balanced — ruin ceiling {formatPercent(RISK_PROFILE_RUIN_TOLERANCE.BALANCED)}</option>
                  <option value="AGGRESSIVE">Aggressive — ruin ceiling {formatPercent(RISK_PROFILE_RUIN_TOLERANCE.AGGRESSIVE)}</option>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Checking…' : 'Check against Risk Guard'}
              </Button>
            </form>
          </Card>

          <div>
            {error && <ErrorState title="Could not evaluate limits" description={error} />}
            {!paths && !error && (
              <EmptyState title="No limits checked yet" description="Enter your limits to see which candidate strategies Risk Guard would approve or reject." />
            )}
            {paths && (
              <div className="space-y-3">
                {paths.map((path) =>
                  path.isNoPlay ? (
                    <Card key={path.id}>
                      <Badge tone="neutral">NO PLAY</Badge>
                      <p className="mt-2 text-sm text-ink-muted">{path.reason}</p>
                    </Card>
                  ) : (
                    <Card key={path.id}>
                      <CardHeader>
                        <div>
                          <CardTitle>{path.label}</CardTitle>
                          <CardDescription>{path.steps.map((s) => s.game.gameName).join(' → ')}</CardDescription>
                        </div>
                        {path.rejectedByRiskGuard ? (
                          <Badge tone="danger">REJECTED</Badge>
                        ) : (
                          <Badge tone="edge">APPROVED</Badge>
                        )}
                      </CardHeader>
                      {path.rejectedByRiskGuard ? (
                        <p className="text-sm text-danger">{path.rejectedByRiskGuard.reason}</p>
                      ) : (
                        <p className="text-sm text-ink-muted">
                          Risk of ruin {formatPercent(path.metrics.riskOfRuin)} is within the{' '}
                          {formatPercent(RISK_PROFILE_RUIN_TOLERANCE[riskProfile])} ceiling for a{' '}
                          {riskProfile.toLowerCase()} profile.
                        </p>
                      )}
                    </Card>
                  ),
                )}
              </div>
            )}
          </div>
        </div>
      </PageBody>
    </div>
  );
}
