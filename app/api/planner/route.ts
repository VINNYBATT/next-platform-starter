import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import { buildPlayPlan } from '@/services/planner.service';

export const runtime = 'nodejs';

const RequestSchema = z.object({
  startingBankroll: z.number().positive(),
  target: z.number().positive(),
  maxLoss: z.number().positive(),
  riskProfile: z.enum(['CONSERVATIVE', 'BALANCED', 'AGGRESSIVE']),
  category: z.enum(['SLOT', 'CRASH', 'LIVE_CASINO', 'ROULETTE', 'BLACKJACK', 'BACCARAT', 'GAME_SHOW', 'OTHER']),
  maxSessionRounds: z.number().int().positive().optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_REQUEST', issues: parsed.error.issues }, { status: 400 });
  }

  if (parsed.data.maxLoss >= parsed.data.startingBankroll) {
    return NextResponse.json(
      { error: 'INVALID_REQUEST', message: 'maxLoss must be less than startingBankroll.' },
      { status: 400 },
    );
  }
  if (parsed.data.target <= parsed.data.startingBankroll) {
    return NextResponse.json(
      { error: 'INVALID_REQUEST', message: 'target must be greater than startingBankroll.' },
      { status: 400 },
    );
  }

  const result = await buildPlayPlan(parsed.data);
  return NextResponse.json(result);
}
