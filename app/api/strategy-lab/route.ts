import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { loadStrategyLab } from '@/services/strategyLab.service';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const gameId = request.nextUrl.searchParams.get('gameId');
  if (!gameId) {
    return NextResponse.json({ error: 'INVALID_REQUEST', message: 'gameId is required.' }, { status: 400 });
  }
  const result = await loadStrategyLab(gameId);
  if (!result) {
    return NextResponse.json({ error: 'NOT_FOUND' }, { status: 404 });
  }
  return NextResponse.json(result);
}
