/* The signed-in learner for this request, from the secure session cookie set by /api/session. */
import { cookies } from 'next/headers';
import { isAdminEmail, planActive, type Viewer } from '../access';
import { admin, adminConfigured } from './firebaseAdmin';

export const SESSION_COOKIE = '__session';
/** A readable flag so the browser knows to sync progress; it holds no secret. */
export const SIGNED_IN_FLAG = 'mw_si';

export async function getViewer(): Promise<Viewer | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !adminConfigured()) return null;
  try {
    const { auth, db } = admin();
    const d = await auth.verifySessionCookie(token);
    const u = (await db.doc(`users/${d.uid}`).get()).data() ?? {};
    const bd = (u.bugDrug ?? {}) as { plan?: string; until?: string };
    return { uid: d.uid, email: d.email ?? '', pro: planActive(bd.until, new Date()), plan: bd.plan, until: bd.until, admin: isAdminEmail(d.email, process.env.ADMIN_EMAILS) };
  } catch {
    return null;
  }
}
