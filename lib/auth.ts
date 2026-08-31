import { SignJWT, jwtVerify } from 'jose';

/**
 * Minimal, dependency-light session layer.
 *
 * Design notes:
 * - Passwords are hashed with bcrypt (see /app/api/auth/register) — never
 *   stored or logged in plaintext.
 * - Sessions are short-lived signed JWTs stored in an httpOnly, secure,
 *   SameSite=Lax cookie — no server-side session table required, though the
 *   Prisma schema keeps a `user_sessions` table for auditability / forced
 *   sign-out support once wired to real infrastructure.
 * - AUTH_SECRET must be a long random value in every real deployment; the
 *   dev fallback below is ONLY for local development against no .env.
 */

export const AUTH_SESSION_COOKIE_NAME = process.env.AUTH_SESSION_COOKIE_NAME || 'osb_session';

const rawSecret =
  process.env.AUTH_SECRET ||
  (process.env.NODE_ENV !== 'production' ? 'dev-only-insecure-secret-do-not-deploy' : undefined);

if (!rawSecret) {
  // Fail loudly rather than silently signing tokens with an empty secret.
  throw new Error('AUTH_SECRET is not configured. Set it in your environment before starting.');
}

const secretKey = new TextEncoder().encode(rawSecret);
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export type SessionRole = 'USER' | 'ADMIN';

export interface SessionPayload {
  userId: string;
  email: string;
  role: SessionRole;
}

export async function createSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(secretKey);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secretKey);
    if (
      typeof payload.userId === 'string' &&
      typeof payload.email === 'string' &&
      (payload.role === 'USER' || payload.role === 'ADMIN')
    ) {
      return { userId: payload.userId, email: payload.email, role: payload.role };
    }
    return null;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  name: AUTH_SESSION_COOKIE_NAME,
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/',
  maxAge: SESSION_TTL_SECONDS,
};
