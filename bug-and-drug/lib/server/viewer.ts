/* The signed-in learner for this request, from the secure session cookie set by /api/session. */
import { cookies } from 'next/headers';
import { isAdminEmail, planActive, type Viewer } from '../access';
import { admin, adminConfigured } from './firebaseAdmin';

export const SESSION_COOKIE = '__session';
/** A readable flag so the browser knows to sync progress; it holds no secret. */
export const SIGNED_IN_FLAG = 'mw_si';

/** A session that is really over (expired, revoked, not ours), as opposed to Google or the database not answering. */
export function sessionIsOver(e: unknown): boolean {
  const { code = '', message = '' } = (e ?? {}) as { code?: string; message?: string };
  return /^auth\/(session-cookie-expired|session-cookie-revoked|argument-error|invalid-argument|user-disabled|user-not-found)$/.test(code) && !/fetching public keys/i.test(message);
}

const within = <T>(p: Promise<T>, ms: number) => {
  let t: ReturnType<typeof setTimeout>;
  return Promise.race([p, new Promise<never>((_, no) => { t = setTimeout(() => no(new Error('timeout')), ms); })]).finally(() => clearTimeout(t));
};

/** Who is signed in. Null only when nobody is; throws when the answer could not be found out, after one retry. */
export async function readViewer(): Promise<(Viewer & { since: number }) | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !adminConfigured()) return null;
  const look = async () => {
    const { auth, db } = admin();
    const d = await auth.verifySessionCookie(token);
    const u = (await db.doc(`users/${d.uid}`).get()).data() ?? {};
    const bd = (u.bugDrug ?? {}) as { plan?: string; until?: string };
    return { uid: d.uid, email: d.email ?? '', pro: planActive(bd.until, new Date()), plan: bd.plan, until: bd.until, admin: isAdminEmail(d.email, process.env.ADMIN_EMAILS), since: d.iat };
  };
  for (let attempt = 0; ; attempt++) {
    try { return await within(look(), attempt ? 4000 : 5000); } catch (e) {
      if (sessionIsOver(e)) return null;
      if (attempt) throw e;
    }
  }
}

export async function getViewer(): Promise<Viewer | null> {
  return readViewer().catch((e) => { console.error('viewer check failed', (e as Error).message); return null; });
}
