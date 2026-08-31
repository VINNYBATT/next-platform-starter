import { NextResponse } from 'next/server';
import { getCasinoDataProvider, getPublicDataProvider, getSportsDataProvider } from '@/providers/registry';

export const runtime = 'nodejs';

export async function GET() {
  const [casino, sports, publicData] = await Promise.all([
    getCasinoDataProvider().health(),
    getSportsDataProvider().health(),
    getPublicDataProvider().health(),
  ]);

  return NextResponse.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    providers: { casino, sports, publicData },
  });
}
