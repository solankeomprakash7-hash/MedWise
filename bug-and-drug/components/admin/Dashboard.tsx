/* The admin dashboard: sign-ups, traffic sources, plans, revenue, lesson completion and the most-missed questions. */
import type { AdminReport } from '@/lib/adminReport';
import type { Module } from '@/lib/schema';
import { StatTile } from '../ui';

const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`;
const short = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function Panel({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-2">
        <h2 className="text-2xl">{title}</h2>
        {note && <p className="label !text-[0.6875rem] text-muted">{note}</p>}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const Th = ({ children, right }: { children: React.ReactNode; right?: boolean }) => (
  <th scope="col" className={`label py-2 pr-3 !text-[0.6875rem] font-normal text-muted ${right ? 'text-right' : 'text-left'}`}>{children}</th>
);
const Td = ({ children, right }: { children: React.ReactNode; right?: boolean }) => (
  <td className={`py-2 pr-3 align-top ${right ? 'text-right font-mono text-sm tabular-nums' : ''}`}>{children}</td>
);

export function Dashboard({ r, modules }: { r: AdminReport; modules: Module[] }) {
  const maxDay = Math.max(1, ...r.signups.map((d) => d.signups));
  return (
    <>
      <div className="mt-8 grid grid-cols-2 gap-px border border-rule bg-rule sm:grid-cols-4">
        <StatTile value={r.signups30.toLocaleString('en-IN')} label="Sign-ups, 30 days" />
        <StatTile value={r.visits30.toLocaleString('en-IN')} label="Visits, 30 days" />
        <StatTile value={`${r.paidUsers} / ${r.totalUsers}`} label="Paid / all accounts" />
        <StatTile value={inr(r.revenue30)} label="Revenue, 30 days" />
      </div>
      <p className="label mt-3 !text-[0.6875rem] text-muted">
        All-time: {inr(r.revenue)} from {r.payments} payments · {r.foundingSold} introductory-price places sold · {r.freeUsers} free accounts
      </p>

      <Panel title="Sign-ups per day" note="Last 30 days, India time">
        <div className="flex h-40 items-end gap-[3px]" role="img" aria-label={`Sign-ups per day over the last 30 days; highest ${maxDay}`}>
          {r.signups.map((d) => (
            <div key={d.day} className="flex h-full flex-1 flex-col justify-end" title={`${short(d.day)}: ${d.signups} sign-ups, ${d.visits} visits`}>
              <div className="w-full bg-red" style={{ height: `${(d.signups / maxDay) * 100}%`, minHeight: d.signups ? 3 : 1, opacity: d.signups ? 1 : 0.25 }} />
            </div>
          ))}
        </div>
        <div className="label mt-2 flex justify-between !text-[0.6875rem] text-muted"><span>{short(r.range[0])}</span><span>{short(r.range[r.range.length - 1])}</span></div>
      </Panel>

      <Panel title="Where people come from" note="Last 30 days · first-touch source">
        {r.sources.length === 0 ? (
          <p className="text-ink-soft">No visits recorded yet. Add <code className="font-mono text-sm">?utm_source=instagram&amp;utm_campaign=reel-name</code> to the links you post.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[30rem] border-collapse">
              <thead className="border-b border-rule"><tr><Th>Source</Th><Th right>Visits</Th><Th right>Sign-ups</Th><Th right>Payments</Th><Th right>Revenue</Th></tr></thead>
              <tbody className="divide-y divide-rule">
                {r.sources.map((s) => (
                  <tr key={s.source}><Td>{s.source}</Td><Td right>{s.visits}</Td><Td right>{s.signups}</Td><Td right>{s.payments}</Td><Td right>{inr(s.revenue)}</Td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {r.campaigns.length > 0 && (
        <Panel title="Which Reel or post" note="utm_campaign / utm_content">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[28rem] border-collapse">
              <thead className="border-b border-rule"><tr><Th>Campaign</Th><Th>Source</Th><Th right>Sign-ups</Th><Th right>Payments</Th></tr></thead>
              <tbody className="divide-y divide-rule">
                {r.campaigns.map((c) => (
                  <tr key={`${c.source}|${c.campaign}`}><Td>{c.campaign}</Td><Td>{c.source}</Td><Td right>{c.signups}</Td><Td right>{c.payments}</Td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <Panel title="Lesson completion" note="Times 'Mark complete' was pressed, all time">
        <div className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
          {modules.map((m) => {
            const counts = m.lessons.map((l) => r.lessonsDone[`${m.id}/${l.slug}`] ?? 0);
            const max = Math.max(1, ...counts);
            return (
              <div key={m.id}>
                <h3 className="text-lg">{m.number}. {m.title}</h3>
                <ol className="mt-2 space-y-1">
                  {m.lessons.map((l, i) => (
                    <li key={l.slug} className="grid grid-cols-[1fr_7rem_2.5rem] items-center gap-2 text-[1rem]">
                      <span className="truncate" title={l.title}>{i + 1}. {l.title}</span>
                      <span className="h-2 bg-paper"><span className="block h-full bg-ink" style={{ width: `${(counts[i] / max) * 100}%` }} /></span>
                      <span className="text-right font-mono text-sm tabular-nums">{counts[i]}</span>
                    </li>
                  ))}
                </ol>
              </div>
            );
          })}
        </div>
      </Panel>

      <Panel title={`Waitlist · ${r.waitlistTotal ?? 0}`} note="Latest 50, with the Reel or link that brought each one">
        {!r.waitlist?.length ? (
          <p className="text-ink-soft">No one yet.</p>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {r.waitlist.map((w) => (
              <li key={w.email} className="flex flex-wrap justify-between gap-x-4 py-2">
                <span><a className="underline underline-offset-4" href={`mailto:${w.email}`}>{w.email}</a>{w.name && <span> · {w.name}</span>}{w.role && <span className="text-ink-soft"> · {w.role}</span>}</span>
                <span className="font-mono text-sm text-muted">{w.source ? `${w.source} · ` : ''}{w.at ? short(w.at.slice(0, 10)) : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="College edition enquiries" note="Latest 30">
        {!r.leads?.length ? (
          <p className="text-ink-soft">None yet.</p>
        ) : (
          <ul className="divide-y divide-rule border-y border-rule">
            {r.leads.map((l) => (
              <li key={l.email} className="flex flex-wrap justify-between gap-x-4 py-2">
                <span><a className="underline underline-offset-4" href={`mailto:${l.email}`}>{l.email}</a>{l.college && <span className="text-ink-soft"> · {l.college}</span>}</span>
                <span className="font-mono text-sm text-muted">{l.at ? short(l.at.slice(0, 10)) : ''}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Most-missed questions" note="Lesson quizzes, Quiz Bank and Daily Challenge, all time">
        {r.mostMissed.length === 0 ? (
          <p className="text-ink-soft">No answers recorded yet.</p>
        ) : (
          <ol className="divide-y divide-rule border-y border-rule">
            {r.mostMissed.map((q) => (
              <li key={q.key} className="grid grid-cols-[1fr_auto] gap-4 py-3">
                <div>
                  <p className="leading-snug">{q.stem}</p>
                  <p className="label mt-1 !text-[0.6875rem] text-muted">{q.where} · {q.key}</p>
                </div>
                <p className="text-right font-mono text-sm tabular-nums"><span className="text-red">{Math.round(q.rate * 100)}%</span><br /><span className="text-muted">{q.missed}/{q.seen}</span></p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </>
  );
}
