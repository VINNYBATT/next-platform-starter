import { notFound } from 'next/navigation';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Table, Thead, Th, Td } from '@/components/ui/Table';
import { ConfidenceBadge, DemoDataBadge } from '@/components/ui/DomainBadges';
import { loadStrategyLab } from '@/services/strategyLab.service';
import { formatPercent } from '@/lib/utils';

export default async function StrategyLabGamePage({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  const lab = await loadStrategyLab(gameId);
  if (!lab) notFound();

  return (
    <div>
      <PageHeader
        eyebrow="Strategy Lab"
        title={lab.game.gameName}
        description="Theoretical RTP is the declared paytable figure. Observed RTP is measured from analyzed rounds. Estimated RTP is the observed figure with its uncertainty range — never confuse the three."
        action={lab.isSimulated ? <DemoDataBadge /> : undefined}
      />
      <PageBody>
        <Card>
          <Table>
            <Thead>
              <tr>
                <Th>Strategy</Th>
                <Th>Theoretical RTP</Th>
                <Th>Observed RTP</Th>
                <Th>Estimated RTP (95%)</Th>
                <Th>Rounds analyzed</Th>
                <Th>Confidence</Th>
              </tr>
            </Thead>
            <tbody>
              {lab.variants.map((variant) => (
                <tr key={variant.label}>
                  <Td className="font-medium">{variant.label}</Td>
                  <Td className="tabular-nums">{formatPercent(variant.rtp.theoreticalRtp)}</Td>
                  <Td className="tabular-nums">
                    {variant.rtp.observedRtp !== null ? formatPercent(variant.rtp.observedRtp) : '—'}
                  </Td>
                  <Td className="tabular-nums text-xs">
                    {variant.rtp.estimatedRtpInterval
                      ? `${formatPercent(variant.rtp.estimatedRtpInterval.lower)} – ${formatPercent(variant.rtp.estimatedRtpInterval.upper)}`
                      : '—'}
                  </Td>
                  <Td className="tabular-nums">{variant.rtp.roundsAnalyzed.toLocaleString()}</Td>
                  <Td>
                    <ConfidenceBadge level={variant.rtp.confidence.level} />
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </PageBody>
    </div>
  );
}
