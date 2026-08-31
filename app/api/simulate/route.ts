import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { runSimulationForGame } from '@/services/simulator.service';

export const runtime = 'nodejs';

const RequestSchema = z.object({
  gameId: z.string().min(1),
  startingBankroll: z.number().positive(),
  stakePerRound: z.number().positive(),
  target: z.number().positive(),
  maxLoss: z.number().positive(),
  simulations: z.number().int().min(100).max(100_000).optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_REQUEST', issues: parsed.error.issues }, { status: 400 });
  }

  const result = await runSimulationForGame(parsed.data);
  if (!result) {
    return NextResponse.json({ error: 'GAME_NOT_FOUND' }, { status: 404 });
  }
  return NextResponse.json(result);
}
