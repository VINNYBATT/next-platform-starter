import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';

const TOPICS = [
  {
    title: 'RTP and house edge',
    body: 'Return to Player (RTP) is the theoretical share of every unit wagered that a game pays back over an infinite number of rounds. House edge is 1 − RTP. Any single session, however long, can differ substantially from the theoretical figure because of variance.',
  },
  {
    title: 'Theoretical vs. observed vs. estimated RTP',
    body: 'Theoretical RTP is declared by the provider. Observed RTP is measured from a specific sample of rounds. Estimated RTP is the observed figure expressed with its statistical uncertainty. OtherSideBet never presents one as the other.',
  },
  {
    title: 'Why streaks are not predictive',
    body: 'For independent RNG games, each round is statistically independent of the last. A run of losses does not make a win "due," and a run of wins does not mean the game has "heated up." Our Statistics Engine actively tests for — and reports the absence of — this kind of structure.',
  },
  {
    title: 'Expected value (EV)',
    body: 'EV = expected return − stake. A negative EV means a bet is expected to lose money on average, even though any individual outcome is uncertain. We only ever label something a positive-EV opportunity when the statistical support behind it clears a confidence bar.',
  },
  {
    title: 'Risk of ruin',
    body: 'The probability that a bankroll is depleted before reaching a target, given a bankroll size, a target, and a win probability per unit stake. Smaller bankrolls relative to stake size and target push this probability up quickly.',
  },
  {
    title: 'Why "no play" is a valid result',
    body: 'When the mathematics do not support a favorable decision within your risk limits, the correct action is to not play. OtherSideBet treats returning a NO PLAY recommendation as a successful outcome of the analysis, not a failure of the product.',
  },
];

export default function LearnPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Learn"
        title="Understand the mathematics before you play"
        description="Betting is not investing. No strategy can guarantee profit — these are the concepts the rest of the product is built on."
      />
      <PageBody>
        <div className="grid gap-4 sm:grid-cols-2">
          {TOPICS.map((topic) => (
            <Card key={topic.title}>
              <CardTitle className="mb-2">{topic.title}</CardTitle>
              <p className="text-sm text-ink-muted">{topic.body}</p>
            </Card>
          ))}
        </div>
      </PageBody>
    </div>
  );
}
