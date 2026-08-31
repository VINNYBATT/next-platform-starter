import Link from 'next/link';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Table, Thead, Th, Td } from '@/components/ui/Table';
import { ConfidenceBadge, DataQualityBadge, DemoDataBadge, EdgeBadge, NoEdgeBadge } from '@/components/ui/DomainBadges';
import { EmptyState } from '@/components/ui/EmptyState';
import { NoPlayCallout } from '@/components/rg/ResponsibleGamblingBanner';
import { AnimatedRow } from '@/components/motion/AnimatedRow';
import { runCasinoScanner } from '@/services/scanner.service';
import { formatPercent } from '@/lib/utils';

export default async function CasinoScannerPage() {
  const scan = await runCasinoScanner();

  return (
    <div>
      <PageHeader
        eyebrow="Casino Intelligence"
        title="Casino Scanner"
        description="Every game under analysis, ranked by data quality, measured edge and model confidence — never by theoretical payout alone."
        action={scan.isSimulated ? <DemoDataBadge /> : undefined}
      />
      <PageBody>
        {!scan.anyOpportunityFound && (
          <div className="mb-6">
            <NoPlayCallout reason="No suitable opportunity found across the scanned catalog. Protect your bankroll." />
          </div>
        )}

        {scan.entries.length === 0 ? (
          <EmptyState
            title="No games available"
            description="No casino data source is configured for this environment."
          />
        ) : (
          <Table>
            <Thead>
              <tr>
                <Th>Game</Th>
                <Th>Category</Th>
                <Th>Theoretical RTP</Th>
                <Th>House edge</Th>
                <Th>Confidence</Th>
                <Th>Data quality</Th>
                <Th>Signal</Th>
              </tr>
            </Thead>
            <tbody>
              {scan.entries.map((entry, index) => (
                <AnimatedRow key={entry.game.gameId} index={index}>
                  <Td>
                    <Link href={`/casino/${entry.game.gameId}`} className="font-medium text-ink hover:text-accent">
                      {entry.game.gameName}
                    </Link>
                    <p className="text-xs text-ink-muted">{entry.game.provider}</p>
                  </Td>
                  <Td className="text-xs text-ink-muted">{entry.game.category.replace('_', ' ')}</Td>
                  <Td className="tabular-nums">{formatPercent(entry.game.roundModel.theoreticalRtp)}</Td>
                  <Td className="tabular-nums">{formatPercent(entry.houseEdge)}</Td>
                  <Td>
                    <ConfidenceBadge level={entry.confidence} />
                  </Td>
                  <Td>
                    <DataQualityBadge quality={entry.game.dataQuality} />
                  </Td>
                  <Td>{entry.edgeClassification === 'POSITIVE_EDGE' ? <EdgeBadge /> : <NoEdgeBadge />}</Td>
                </AnimatedRow>
              ))}
            </tbody>
          </Table>
        )}
      </PageBody>
    </div>
  );
}
