import Link from 'next/link';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { NotConfiguredBadge } from '@/components/ui/DomainBadges';
import { getCasinoDataProvider } from '@/providers/registry';

export default async function LiveIntelligencePage() {
  const provider = getCasinoDataProvider();
  const games = await provider.getGames();
  const list = games === 'NOT_SUPPORTED' ? [] : games;

  return (
    <div>
      <PageHeader
        eyebrow="Live Casino Intelligence"
        title="Live"
        description="This pipeline is architected end to end — live data → normalization → validation → statistics → risk → strategy → re-evaluation — but no live feed is connected in this environment yet. We never fabricate real-time data."
      />
      <PageBody>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((game) => (
            <Card key={game.gameId}>
              <div className="mb-2 flex items-start justify-between">
                <CardTitle>{game.gameName}</CardTitle>
                <NotConfiguredBadge />
              </div>
              <CardDescription>{game.provider} · {game.category.replace('_', ' ')}</CardDescription>
              <p className="mt-3 text-xs text-ink-faint">
                Data is outdated. Live analysis temporarily unavailable.
              </p>
              <Link href={`/casino/${game.gameId}`} className="mt-3 inline-block text-xs font-semibold text-accent">
                VIEW ANALYSIS →
              </Link>
            </Card>
          ))}
        </div>
      </PageBody>
    </div>
  );
}
