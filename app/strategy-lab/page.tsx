import Link from 'next/link';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { DemoDataBadge } from '@/components/ui/DomainBadges';
import { StaggerList } from '@/components/motion/StaggerList';
import { getCasinoDataProvider } from '@/providers/registry';

export default async function StrategyLabIndexPage() {
  const provider = getCasinoDataProvider();
  const games = await provider.getGames();
  const list = games === 'NOT_SUPPORTED' ? [] : games;

  return (
    <div>
      <PageHeader
        eyebrow="Strategy Lab"
        title="Compare strategies, game by game"
        description="Normal spins, stake levels, and feature/bonus buys — with theoretical, observed and estimated RTP always kept separate."
      />
      <PageBody>
        <StaggerList className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((game) => (
            <Link key={game.gameId} href={`/strategy-lab/${game.gameId}`}>
              <Card className="h-full transition-colors hover:border-accent/50">
                <div className="mb-2 flex items-start justify-between">
                  <CardTitle>{game.gameName}</CardTitle>
                  {game.isSimulated && <DemoDataBadge />}
                </div>
                <CardDescription>
                  {game.provider} · {game.category.replace('_', ' ')}
                </CardDescription>
              </Card>
            </Link>
          ))}
        </StaggerList>
      </PageBody>
    </div>
  );
}
