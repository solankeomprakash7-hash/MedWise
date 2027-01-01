import { describe, expect, it } from 'vitest';
import { remembered } from '@/lib/plan';
import { sessionIsOver } from '@/lib/server/viewer';

const now = Date.parse('2027-01-01T00:00:00Z');
const s = (o: object) => JSON.stringify(o);

describe('a member stays Pro while the check is slow', () => {
  it('remembers the last clear answer, but never past the plan’s end or a session’s life', () => {
    expect(remembered(s({ pro: true, until: '2027-06-01T00:00:00Z', at: now - 1000 }), now)).toBe(true);
    expect(remembered(s({ pro: true, until: '2026-12-31T00:00:00Z', at: now - 1000 }), now)).toBe(false);
    expect(remembered(s({ pro: true, at: now - 15 * 86_400_000 }), now)).toBeNull();
    expect(remembered(s({ pro: false, at: now }), now)).toBe(false);
    for (const x of [null, '', 'junk']) expect(remembered(x, now)).toBeNull();
  });
  it('tells a finished session from a server that did not answer', () => {
    for (const code of ['auth/session-cookie-expired', 'auth/session-cookie-revoked', 'auth/argument-error']) expect(sessionIsOver({ code, message: 'x' })).toBe(true);
    expect(sessionIsOver({ code: 'auth/argument-error', message: 'Error fetching public keys for Google certs: timeout' })).toBe(false);
    expect(sessionIsOver(new Error('timeout'))).toBe(false);
    expect(sessionIsOver({ code: 14, message: 'UNAVAILABLE' })).toBe(false);
  });
});
