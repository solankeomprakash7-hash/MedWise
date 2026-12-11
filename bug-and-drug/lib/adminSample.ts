/* Made-up figures used only to check the admin page's layout on a copy with no database (ADMIN_DEMO=1). */
import { buildReport, dayRange } from './adminReport';
import { loadModules } from './content';
import { challengePool } from './practiceData';

export function sampleReport() {
  const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
  const days = dayRange(today, 30);
  const srcs: Record<string, string>[] = [{ utm_source: 'instagram', utm_campaign: 'reel-clarithro-mrsa' }, { utm_source: 'instagram', utm_campaign: 'reel-esbl' }, { ref: 'whatsapp.com' }, {}];
  const users = days.flatMap((d, i) => Array.from({ length: (i * 7) % 5 + (i > 20 ? 4 : 1) }, (_, k) => ({ joined: `${d}T06:00:00Z`, utm: srcs[(i + k) % 4] })));
  const qs = challengePool().slice(0, 12);
  const mods = loadModules();
  const report = buildReport({
    today,
    days: 30,
    recentUsers: users,
    totalUsers: users.length + 40,
    paidUsers: 23,
    payments: users.slice(0, 23).map((u) => ({ amount: 49_900, paidAt: u.joined, plan: 'founding', utm: u.utm })),
    daily: days.map((d, i) => ({ id: d, visits: 30 + i * 4, src: { instagram: 20 + i * 3, 'whatsapp-com': 6, direct: 4 + i } })),
    lessonsDone: Object.fromEntries(mods.flatMap((m) => m.lessons.map((l, i) => [`${m.id}/${l.slug}`, Math.max(0, 40 - i * 7 - m.number * 2)]))),
    seen: Object.fromEntries(qs.map((q) => [q.key, 40])),
    missed: Object.fromEntries(qs.map((q, i) => [q.key, 30 - i * 2])),
    questions: new Map(qs.map((q) => [q.key, { stem: q.stem, where: 'Sample' }])),
    foundingSold: 23,
  });
  return { ...report, leads: [{ email: 'hod.pharmacology@example.edu.in', college: 'Sample Government Medical College', at: `${today}T05:00:00Z` }] };
}
