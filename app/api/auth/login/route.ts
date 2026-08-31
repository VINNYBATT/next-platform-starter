import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSessionToken, sessionCookieOptions } from '@/lib/auth';

export const runtime = 'nodejs';

const RequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_REQUEST' }, { status: 400 });
  }

  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    const valid = user ? await bcrypt.compare(parsed.data.password, user.passwordHash) : false;

    if (!user || !valid) {
      // Same response for "no such user" and "wrong password" — do not leak
      // account existence.
      return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
    }

    const token = await createSessionToken({ userId: user.id, email: user.email, role: user.role });
    const response = NextResponse.json({ id: user.id, email: user.email });
    response.cookies.set(sessionCookieOptions.name, token, sessionCookieOptions);
    return response;
  } catch {
    return NextResponse.json(
      {
        error: 'DATABASE_NOT_CONFIGURED',
        message: 'Could not reach the database. Set DATABASE_URL and run prisma migrate before using auth.',
      },
      { status: 503 },
    );
  }
}
