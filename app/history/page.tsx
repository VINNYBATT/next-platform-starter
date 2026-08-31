import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { EmptyState } from '@/components/ui/EmptyState';

export default function HistoryPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Model tracking"
        title="History"
        description="Every analysis is meant to be recorded — including the ones that turn out wrong. Nothing is cherry-picked or deleted on failure."
      />
      <PageBody>
        <EmptyState
          title="No history yet"
          description="Signals recorded from Play Planner and Strategy Lab runs will appear here once persisted to the signals / signal_results tables in a connected database."
        />
      </PageBody>
    </div>
  );
}
