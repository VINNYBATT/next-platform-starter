import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardDescription, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Table, Thead, Th, Td } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { getCasinoDataProvider, getPublicDataProvider, getSportsDataProvider } from '@/providers/registry';

export default async function AdminPage() {
  const [casino, sports, publicData] = await Promise.all([
    getCasinoDataProvider().health(),
    getSportsDataProvider().health(),
    getPublicDataProvider().health(),
  ]);
  const sources = [casino, sports, publicData];

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Admin Intelligence Center"
        description="Operational status only — nothing here fabricates coverage that isn't actually connected."
      />
      <PageBody>
        <div className="space-y-6">
          <Card>
            <CardTitle className="mb-3">Data sources / provider health</CardTitle>
            <Table>
              <Thead>
                <tr>
                  <Th>Provider</Th>
                  <Th>Status</Th>
                  <Th>Last sync</Th>
                  <Th>Detail</Th>
                </tr>
              </Thead>
              <tbody>
                {sources.map((s) => (
                  <tr key={s.providerKey}>
                    <Td className="font-medium">{s.providerKey}</Td>
                    <Td>
                      <Badge tone={s.status === 'CONNECTED' ? 'edge' : s.status === 'ERROR' ? 'danger' : 'neutral'}>
                        {s.status.replace('_', ' ')}
                      </Badge>
                    </Td>
                    <Td className="text-xs text-ink-muted">{s.lastSync ?? '—'}</Td>
                    <Td className="text-xs text-ink-muted">{s.detail ?? '—'}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card>
              <CardTitle className="mb-2">Operator coverage</CardTitle>
              <CardDescription>No operator integrations are connected in this environment.</CardDescription>
              <EmptyState title="INTEGRATION NOT AVAILABLE" description="Connect an operator data source to populate coverage." />
            </Card>
            <Card>
              <CardTitle className="mb-2">Model performance</CardTitle>
              <CardDescription>Populated from the signals / signal_results tables once signals are recorded.</CardDescription>
              <EmptyState title="No signals recorded yet" description="Model performance reporting has nothing to summarize until real signals accumulate history." />
            </Card>
            <Card>
              <CardTitle className="mb-2">Responsible gambling</CardTitle>
              <CardDescription>responsible_gambling_events table — stop-condition triggers, self-exclusion requests, etc.</CardDescription>
              <EmptyState title="No events recorded yet" />
            </Card>
            <Card>
              <CardTitle className="mb-2">Errors &amp; audit logs</CardTitle>
              <CardDescription>audit_logs table.</CardDescription>
              <EmptyState title="No audit log entries yet" />
            </Card>
          </div>
        </div>
      </PageBody>
    </div>
  );
}
