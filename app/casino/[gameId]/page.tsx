import { notFound } from 'next/navigation';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Table, Thead, Th, Td } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ConfidenceBadge, DataQualityBadge, DemoDataBadge } from '@/components/ui/DomainBadges';
import { getCasinoDataProvider } from '@/providers/registry';
import { computeRtp } from '@/engines/rtp';
import { runsTest } from '@/engines/statistics';
import { loadStrategyLab } from '@/services/strategyLab.service';
import { formatPercent } from '@/lib/utils';

export default async function GamePage({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  const provider = getCasinoDataProvider();
  const game = await provider.getGameMetadata(gameId);
  if (!game || game === 'NOT_SUPPORTED') notFound();

  const historical = await provider.getHistoricalRounds({ gameId, limit: 20_000 });
  const rounds = historical === 'NOT_SUPPORTED' ? null : historical;

  const rtp = computeRtp({
    theoreticalRtp: game.roundModel.theoreticalRtp,
    totalWagered: rounds?.totalWagered ?? 0,
    totalPaidOut: rounds?.totalPaidOut ?? 0,
    roundsAnalyzed: rounds?.rounds.length ?? 0,
    dataSourceReliability: 'UNVERIFIED',
    dataCompleteness: 0.5,
  });

  const signal = rounds
    ? runsTest(rounds.rounds.map((r) => r.payout > 0))
    : { predictiveSignalDetected: false, pValue: 1, runs: 0, expectedRuns: 0, zStatistic: 0 };

  const lab = await loadStrategyLab(gameId);

  return (
    <div>
      <PageHeader
        eyebrow={game.provider}
        title={game.gameName}
        description={`${game.category.replace('_', ' ')} · Volatility: ${game.roundModel.volatility.replace('_', ' ')}`}
        action={game.isSimulated ? <DemoDataBadge /> : undefined}
      />
      <PageBody>
        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Metric label="Theoretical RTP" value={formatPercent(rtp.theoreticalRtp)} />
          <Metric
            label="Observed RTP"
            value={rtp.observedRtp !== null ? formatPercent(rtp.observedRtp) : '—'}
            hint={`${rtp.roundsAnalyzed.toLocaleString()} rounds analyzed`}
          />
          <Metric label="Volatility" value={game.roundModel.volatility.replace('_', ' ')} />
          <Metric
            label="Predictive signal"
            value={signal.predictiveSignalDetected ? 'DETECTED' : 'NOT DETECTED'}
            hint="Runs test on win/loss sequence"
          />
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div>
              <CardTitle>RTP confidence</CardTitle>
              <CardDescription>{rtp.explanation}</CardDescription>
            </div>
            <div className="flex gap-2">
              <ConfidenceBadge level={rtp.confidence.level} />
              <DataQualityBadge quality={game.dataQuality} />
            </div>
          </CardHeader>
          {rtp.estimatedRtpInterval && (
            <p className="text-sm text-ink-muted">
              Estimated RTP 95% interval:{' '}
              <span className="tabular-nums text-ink">
                {formatPercent(rtp.estimatedRtpInterval.lower)} – {formatPercent(rtp.estimatedRtpInterval.upper)}
              </span>
            </p>
          )}
        </Card>

        {lab && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Strategy comparison</CardTitle>
            </CardHeader>
            <Table>
              <Thead>
                <tr>
                  <Th>Strategy</Th>
                  <Th>Stake multiplier</Th>
                  <Th>Theoretical RTP</Th>
                  <Th>Observed RTP</Th>
                  <Th>Confidence</Th>
                </tr>
              </Thead>
              <tbody>
                {lab.variants.map((variant) => (
                  <tr key={variant.label}>
                    <Td className="font-medium">{variant.label}</Td>
                    <Td className="tabular-nums">{variant.stakeMultiplier}×</Td>
                    <Td className="tabular-nums">{formatPercent(variant.rtp.theoreticalRtp)}</Td>
                    <Td className="tabular-nums">
                      {variant.rtp.observedRtp !== null ? formatPercent(variant.rtp.observedRtp) : '—'}
                    </Td>
                    <Td>
                      <ConfidenceBadge level={variant.rtp.confidence.level} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            </Table>
            <p className="mt-3 text-xs text-ink-faint">
              A higher stake multiplier does not imply a higher RTP — feature-buy variants without a
              connected round-level data source show only their theoretical figure.
            </p>
          </Card>
        )}

        <div className="grid gap-6 sm:grid-cols-2">
          <Card>
            <CardTitle className="mb-3">Why this reading?</CardTitle>
            <ol className="list-decimal space-y-1.5 pl-4 text-sm text-ink-muted">
              <li>Sample size: {rtp.roundsAnalyzed.toLocaleString()} rounds analyzed.</li>
              <li>Data source: {game.dataSource}{game.isSimulated ? ' (development synthetic data)' : ''}.</li>
              <li>Historical distribution reviewed via the RTP and Statistics engines.</li>
              <li>Randomness diagnostics run (runs test on win/loss sequence).</li>
              <li>Model confidence: {rtp.confidence.level}.</li>
            </ol>
          </Card>
          <Card>
            <CardTitle className="mb-3">What could make this wrong?</CardTitle>
            <ul className="list-disc space-y-1.5 pl-4 text-sm text-ink-muted">
              {rtp.confidence.caveats.map((caveat) => (
                <li key={caveat}>{caveat}</li>
              ))}
              <li>Variance: short-run results can diverge substantially from theoretical RTP.</li>
              <li>New information: rule/paytable changes are not always reflected immediately.</li>
            </ul>
          </Card>
        </div>

        <div className="mt-6">
          <Badge tone={signal.predictiveSignalDetected ? 'caution' : 'neutral'}>
            {signal.predictiveSignalDetected
              ? 'Non-random structure detected in this sample — investigate before treating as an edge.'
              : 'No predictive signal detected. Historical outcomes are not evidence about the next round.'}
          </Badge>
        </div>
      </PageBody>
    </div>
  );
}

function Metric({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-1 text-xl font-bold text-ink">{value}</p>
      {hint && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
    </Card>
  );
}
