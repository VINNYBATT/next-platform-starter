import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { createSessionToken, sessionCookieOptions } from '@/lib/auth';

export const runtime = 'nodejs';

const RequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(10, 'Password must be at least 10 characters.'),
  displayName: z.string().min(1).max(80).optional(),
  jurisdiction: z.string().length(2).optional(),
});

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_REQUEST', issues: parsed.error.issues }, { status: 400 });
  }

  const { email, password, displayName, jurisdiction } = parsed.data;

  try {
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json({ error: 'EMAIL_IN_USE' }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { email, passwordHash, displayName, jurisdiction: jurisdiction ?? 'BR' },
    });

    const token = await createSessionToken({ userId: user.id, email: user.email, role: user.role });
    const response = NextResponse.json({ id: user.id, email: user.email });
    response.cookies.set(sessionCookieOptions.name, token, sessionCookieOptions);
    return response;
  } catch {
    // Most likely cause in this environment: DATABASE_URL is not pointed at
    // a live Postgres instance yet. Surface that plainly instead of a
    // generic 500 with no explanation.
    return NextResponse.json(
      {
        error: 'DATABASE_NOT_CONFIGURED',
        message: 'Could not reach the database. Set DATABASE_URL and run prisma migrate before using auth.',
      },
      { status: 503 },
    );
  }
}
