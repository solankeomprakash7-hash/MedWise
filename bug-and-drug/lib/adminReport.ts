/* Turns raw records into the admin dashboard's numbers. Pure, so it can be tested without a database. */

export type RawUser = { joined: string; utm?: Record<string, string> | null };
export type RawPayment = { amount: number; paidAt?: string; plan?: string; utm?: Record<string, string> | null };
export type RawDay = { id: string; visits?: number; completions?: number; src?: Record<string, number> };
export type QuestionInfo = { stem: string; where: string };

export const sourceOf = (u?: Record<string, string> | null) =>
  (u?.utm_source || u?.ref || 'direct').toLowerCase().replace(/^www\./, '').slice(0, 40);
/** Which Reel or post: the campaign and content tags, when the link carried them. */
export const campaignOf = (u?: Record<string, string> | null) => [u?.utm_campaign, u?.utm_content].filter(Boolean).join(' / ') || '';

const istDay = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60_000).toISOString().slice(0, 10);

export function dayRange(endDay: string, days: number) {
  const end = Date.parse(`${endDay}T00:00:00Z`);
  return Array.from({ length: days }, (_, i) => new Date(end - (days - 1 - i) * 86_400_000).toISOString().slice(0, 10));
}

export type SourceRow = { source: string; visits: number; signups: number; payments: number; revenue: number };

export function buildReport(input: {
  today: string;
  days: number;
  recentUsers: RawUser[];
  totalUsers: number;
  paidUsers: number;
  payments: RawPayment[];
  daily: RawDay[];
  lessonsDone: Record<string, number>;
  seen: Record<string, number>;
  missed: Record<string, number>;
  questions: Map<string, QuestionInfo>;
  foundingSold: number;
}) {
  const range = dayRange(input.today, input.days);
  const inRange = new Set(range);
  const signups = Object.fromEntries(range.map((d) => [d, 0]));
  for (const u of input.recentUsers) { const d = istDay(u.joined); if (d in signups) signups[d]++; }

  const visitsByDay = Object.fromEntries(range.map((d) => [d, 0]));
  const sources = new Map<string, SourceRow>();
  const row = (s: string) => sources.get(s) ?? sources.set(s, { source: s, visits: 0, signups: 0, payments: 0, revenue: 0 }).get(s)!;
  for (const d of input.daily) {
    if (!inRange.has(d.id)) continue;
    visitsByDay[d.id] = d.visits ?? 0;
    for (const [s, n] of Object.entries(d.src ?? {})) row(s).visits += n;
  }
  for (const u of input.recentUsers) row(sourceOf(u.utm)).signups++;

  const campaigns = new Map<string, { campaign: string; source: string; signups: number; payments: number }>();
  const camp = (u?: Record<string, string> | null) => {
    const c = campaignOf(u);
    if (!c) return null;
    const k = `${sourceOf(u)}|${c}`;
    return campaigns.get(k) ?? campaigns.set(k, { campaign: c, source: sourceOf(u), signups: 0, payments: 0 }).get(k)!;
  };
  for (const u of input.recentUsers) { const c = camp(u.utm); if (c) c.signups++; }

  let revenue = 0;
  let revenue30 = 0;
  for (const p of input.payments) {
    const rupees = p.amount / 100;
    revenue += rupees;
    if (p.paidAt && inRange.has(istDay(p.paidAt))) {
      revenue30 += rupees;
      const r = row(sourceOf(p.utm));
      r.payments++;
      r.revenue += rupees;
      const c = camp(p.utm);
      if (c) c.payments++;
    }
  }

  const mostMissed = Object.entries(input.missed)
    .map(([key, miss]) => ({ key, missed: miss, seen: Math.max(input.seen[key] ?? miss, miss), ...(input.questions.get(key) ?? { stem: key, where: '' }) }))
    .map((q) => ({ ...q, rate: q.missed / q.seen }))
    .sort((a, b) => b.missed - a.missed || b.rate - a.rate)
    .slice(0, 15);

  return {
    range,
    signups: range.map((d) => ({ day: d, signups: signups[d], visits: visitsByDay[d] })),
    signups30: input.recentUsers.filter((u) => inRange.has(istDay(u.joined))).length,
    visits30: range.reduce((n, d) => n + visitsByDay[d], 0),
    totalUsers: input.totalUsers,
    paidUsers: input.paidUsers,
    freeUsers: Math.max(0, input.totalUsers - input.paidUsers),
    revenue,
    revenue30,
    payments: input.payments.length,
    foundingSold: input.foundingSold,
    sources: [...sources.values()].sort((a, b) => b.signups - a.signups || b.visits - a.visits),
    campaigns: [...campaigns.values()].sort((a, b) => b.signups - a.signups || b.payments - a.payments).slice(0, 20),
    lessonsDone: input.lessonsDone,
    mostMissed,
  };
}
export type Lead = { email: string; college: string; at: string };
export type WaitlistEntry = { email: string; name: string; role: string; source: string; at: string };
export type AdminReport = ReturnType<typeof buildReport> & { leads?: Lead[]; waitlist?: WaitlistEntry[]; waitlistTotal?: number };
