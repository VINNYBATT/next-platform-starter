import { cookies } from 'next/headers';
import { PageBody, PageHeader } from '@/components/ui/PageHeader';
import { Card, CardTitle } from '@/components/ui/Card';
import { AUTH_SESSION_COOKIE_NAME, verifySessionToken } from '@/lib/auth';
import { getJurisdiction } from '@/lib/jurisdiction';
import { LogoutButton } from '@/components/auth/LogoutButton';

export default async function ProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_SESSION_COOKIE_NAME)?.value;
  const session = token ? await verifySessionToken(token) : null;

  // Middleware already guards this route, but render defensively.
  if (!session) {
    return (
      <PageBody>
        <p className="text-sm text-ink-muted">Not signed in.</p>
      </PageBody>
    );
  }

  const jurisdiction = getJurisdiction('BR');

  return (
    <div>
      <PageHeader eyebrow="Account" title="Profile" action={<LogoutButton />} />
      <PageBody>
        <div className="grid gap-4 sm:grid-cols-2">
          <Card>
            <CardTitle className="mb-3">Account</CardTitle>
            <dl className="space-y-2 text-sm">
              <Row label="Email" value={session.email} />
              <Row label="Role" value={session.role} />
            </dl>
          </Card>
          <Card>
            <CardTitle className="mb-3">Jurisdiction</CardTitle>
            <dl className="space-y-2 text-sm">
              <Row label="Country" value={jurisdiction.country} />
              <Row label="Legal status" value={jurisdiction.legalStatus} />
              <Row label="Minimum age" value={String(jurisdiction.ageRequirement)} />
              <Row label="Play Planner available" value={jurisdiction.availableFeatures.playPlanner ? 'Yes' : 'No'} />
            </dl>
          </Card>
        </div>
      </PageBody>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between border-b border-border pb-2">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="font-medium text-ink">{value}</dd>
    </div>
  );
}
