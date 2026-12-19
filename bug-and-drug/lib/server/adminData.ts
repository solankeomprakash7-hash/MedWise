/* Reads the admin dashboard's records from Firestore (server only, with the admin key). */
import { FieldPath } from 'firebase-admin/firestore';
import { loadModules } from '../content';
import { buildReport, dayRange, type QuestionInfo, type RawDay, type RawPayment, type RawUser } from '../adminReport';
import { challengePool } from '../practiceData';
import { admin } from './firebaseAdmin';
import { ANSWERS, DAILY, LESSONS, dayIST } from './analytics';
import { ORDERS } from './payments';

export async function loadAdminReport(days = 30) {
  const { db } = admin();
  const today = dayIST();
  const first = dayRange(today, days)[0];
  const since = new Date(Date.parse(`${first}T00:00:00Z`) - 330 * 60_000).toISOString();
  const now = new Date().toISOString();
  const [recent, total, paid, pays, daily, lessons, answers, founding, leads, waitlist, waitlistCount] = await Promise.all([
    db.collection('users').where('bugDrugJoined', '>=', since).select('bugDrugJoined', 'bugDrugUtm').get(),
    db.collection('users').where('bugDrugJoined', '>', '').count().get(),
    db.collection('users').where('bugDrug.until', '>', now).count().get(),
    db.collection(ORDERS).where('status', '==', 'paid').select('amount', 'paidAt', 'plan', 'utm').get(),
    db.collection(DAILY).where(FieldPath.documentId(), '>=', first).get(),
    db.doc(LESSONS).get(),
    db.doc(ANSWERS).get(),
    db.doc('bdStats/founding').get(),
    db.collection('bdLeads').orderBy('at', 'desc').limit(30).get(),
    db.collection('bdWaitlist').orderBy('at', 'desc').limit(50).get(),
    db.collection('bdWaitlist').count().get(),
  ]);

  const modules = loadModules();
  const titles = new Map(modules.flatMap((m) => m.lessons.map((l) => [`${m.id}/${l.slug}`, `${m.title} · ${l.title}`])));
  const questions = new Map<string, QuestionInfo>(
    challengePool().map((q) => [q.key, { stem: q.stem, where: q.module && q.lesson ? titles.get(`${q.module}/${q.lesson}`) ?? '' : 'Daily Challenge' }]),
  );

  const report = buildReport({
    today,
    days,
    recentUsers: recent.docs.map((d): RawUser => ({ joined: d.get('bugDrugJoined'), utm: d.get('bugDrugUtm') })),
    totalUsers: total.data().count,
    paidUsers: paid.data().count,
    payments: pays.docs.map((d) => d.data() as RawPayment),
    daily: daily.docs.map((d) => ({ id: d.id, ...d.data() }) as RawDay),
    lessonsDone: (lessons.get('done') ?? {}) as Record<string, number>,
    seen: (answers.get('seen') ?? {}) as Record<string, number>,
    missed: (answers.get('missed') ?? {}) as Record<string, number>,
    questions,
    foundingSold: (founding.get('sold') as number) ?? 0,
  });
  return { ...report, leads: leads.docs.map((d) => ({ email: d.get('email') as string, college: [d.get('name'), d.get('college'), d.get('role')].filter(Boolean).join(' · '), at: d.get('at') as string })),
    waitlistTotal: waitlistCount.data().count,
    waitlist: waitlist.docs.map((d) => ({ email: d.get('email') as string, name: (d.get('name') as string) || '', role: [(d.get('role') as string) || '', (d.get('lists') as Record<string, string> | undefined)?.['clinician-pro'] ? 'Clinician Pro' : ''].filter(Boolean).join(' · '), source: ((d.get('utm') as Record<string, string> | undefined)?.utm_source) || '', at: d.get('at') as string })),
  };
}
