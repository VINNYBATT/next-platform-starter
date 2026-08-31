import Link from 'next/link';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ConfidenceBadge, DemoDataBadge, EdgeBadge, NoEdgeBadge } from '@/components/ui/DomainBadges';
import { AnimatedList } from '@/components/motion/AnimatedList';
import { OtherSideVisual } from '@/components/three/OtherSideVisual';
import { runCasinoScanner } from '@/services/scanner.service';
import { formatPercent } from '@/lib/utils';

export default async function DashboardPage() {
  const scan = await runCasinoScanner();
  const top = scan.entries.slice(0, 4);
  const noEdge = scan.entries.filter((e) => e.edgeClassification !== 'POSITIVE_EDGE');

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="See the game from the other side."
        description="Know their edge. Protect yours. This dashboard summarizes your active plan and the current state of the games under analysis — never a promise of profit."
        action={
          <Link href="/planner">
            <Button>Build a Play Plan</Button>
          </Link>
        }
      />
      <PageBody>
        <OtherSideVisual className="mb-6 h-40 sm:h-56" />

        <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Active plan" value="None" hint="Start one in Play Planner" />
          <StatCard label="Bankroll" value="—" hint="Set in Play Planner or Risk Guard" />
          <StatCard label="Risk profile" value="Not set" hint="Conservative / Balanced / Aggressive" />
          <StatCard
            label="Games scanned"
            value={String(scan.entries.length)}
            hint={scan.isSimulated ? 'Demo dataset' : 'Live-connected'}
          />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Best available opportunities</CardTitle>
                <CardDescription>Ranked by data quality and measured edge, not theoretical payout.</CardDescription>
              </div>
              {scan.isSimulated && <DemoDataBadge />}
            </CardHeader>
            {top.length === 0 ? (
              <EmptyState title="No games scanned yet" description="No casino data source is configured." />
            ) : (
              <AnimatedList className="space-y-3">
                {top.map((entry) => (
                  <div key={entry.game.gameId} className="flex items-center justify-between gap-3 text-sm">
                    <div>
                      <Link href={`/casino/${entry.game.gameId}`} className="font-medium text-ink hover:text-accent">
                        {entry.game.gameName}
                      </Link>
                      <p className="text-xs text-ink-muted">{entry.game.provider}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {entry.edgeClassification === 'POSITIVE_EDGE' ? <EdgeBadge /> : <NoEdgeBadge />}
                      <ConfidenceBadge level={entry.confidence} />
                    </div>
                  </div>
                ))}
              </AnimatedList>
            )}
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>No-play opportunities</CardTitle>
                <CardDescription>Games where no reliable predictive edge is currently detected.</CardDescription>
              </div>
            </CardHeader>
            {noEdge.length === 0 ? (
              <EmptyState title="Nothing to flag" description="All scanned games currently show a positive edge classification." />
            ) : (
              <AnimatedList className="space-y-2 text-sm">
                {noEdge.slice(0, 5).map((entry) => (
                  <div key={entry.game.gameId} className="flex items-center justify-between text-ink-muted">
                    <span>{entry.game.gameName}</span>
                    <span className="tabular-nums text-xs">
                      House edge {formatPercent(entry.houseEdge)}
                    </span>
                  </div>
                ))}
              </AnimatedList>
            )}
          </Card>
        </div>
      </PageBody>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
      <p className="mt-1 text-xs text-ink-faint">{hint}</p>
    </Card>
  );
}
