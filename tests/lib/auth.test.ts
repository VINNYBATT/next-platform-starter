import { describe, expect, it } from 'vitest';
import { createSessionToken, verifySessionToken } from '@/lib/auth';

describe('auth session tokens', () => {
  it('round-trips a valid payload', async () => {
    const token = await createSessionToken({ userId: 'u1', email: 'a@b.com', role: 'USER' });
    const payload = await verifySessionToken(token);
    expect(payload).toEqual({ userId: 'u1', email: 'a@b.com', role: 'USER' });
  });

  it('rejects a tampered token', async () => {
    const token = await createSessionToken({ userId: 'u1', email: 'a@b.com', role: 'USER' });
    const tampered = token.slice(0, -2) + (token.at(-2) === 'a' ? 'b' : 'a') + token.at(-1);
    const payload = await verifySessionToken(tampered);
    expect(payload).toBeNull();
  });

  it('rejects garbage input', async () => {
    expect(await verifySessionToken('not-a-jwt')).toBeNull();
  });
});
