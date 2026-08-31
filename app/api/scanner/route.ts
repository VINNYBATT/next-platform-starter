import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { runCasinoScanner } from '@/services/scanner.service';
import type { GameCategory } from '@/types/domain';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  const category = request.nextUrl.searchParams.get('category') as GameCategory | null;
  const result = await runCasinoScanner(category ? { category } : undefined);
  return NextResponse.json(result);
}
