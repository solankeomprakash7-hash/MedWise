'use client';
/* The Daily Bug Challenge: one question a day (changing at midnight in India), a streak, and a share card for Instagram stories. */
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Flame, Share2 } from 'lucide-react';
import { currentStreak, dailyIndex, EMPTY_STREAK, istDay, playDaily, type Streak } from '@/lib/practice';
import { KEYS, readStore, useStore, writeStore } from '@/lib/store';
import { shareCard } from '../learn/shareImage';
import { QuestionCard, type BankQuestion } from './QuestionCard';
import { Button, cx } from '../ui';
import { trackAnswer } from '@/lib/track';

type DailyState = Streak & { picks?: Record<string, string> };
const EMPTY: DailyState = { ...EMPTY_STREAK, picks: {} };

export function DailyChallenge({ pool, sources, compact }: { pool: BankQuestion[]; sources: Record<string, string>; compact?: boolean }) {
  const [day, setDay] = useState<number | null>(null);
  useEffect(() => { setDay(istDay(new Date())); }, []);
  const state = useStore<DailyState>(KEYS.daily, EMPTY);
  const [status, setStatus] = useState('');
  const reduce = useReducedMotion();
  if (day === null) return <div className={compact ? 'h-64 rounded-[12px] bg-paper' : 'mt-8 h-96 rounded-[12px] bg-paper'} aria-hidden />;

  const q = pool[dailyIndex(day, pool.length)];
  const picked = state.picks?.[day];
  const played = state.history[day] !== undefined;
  const correct = state.history[day] === true;
  const streak = currentStreak(state, day);
  const date = new Date(day * 86_400_000).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const last7 = Array.from({ length: 7 }, (_, k) => day - 6 + k);

  const pick = (id: string) => {
    const s = readStore<DailyState>(KEYS.daily, EMPTY);
    if (s.history[day] !== undefined) return;
    const next = playDaily(s, day, id === q.answer);
    trackAnswer(q.key, id === q.answer);
    writeStore(KEYS.daily, EMPTY, { ...next, picks: { ...s.picks, [day]: id } });
  };

  const share = async () => {
    setStatus('Making your card…');
    const r = await shareCard({
      kicker: `Daily Bug Challenge · ${date}`,
      title: q.stem.length > 110 ? 'Today’s bug challenge' : q.stem,
      items: [
        correct ? 'I got today’s question right.' : 'Today’s one got me. Can you beat it?',
        `Streak: ${streak} day${streak === 1 ? '' : 's'} · best ${Math.max(state.best, streak)}`,
        'One antibiotic question a day at MedWise Bug & Drug.',
      ],
      footer: 'MEDWISE · BUG & DRUG · DAILY CHALLENGE',
    }, `medwise-daily-${day}`);
    setStatus(r === 'shared' ? 'Shared.' : r === 'downloaded' ? 'Saved to your downloads: post it to your story.' : 'Could not make the card.');
  };

  // Home: just the question, answered in one tap, with the streak and a way to the full challenge page.
  if (compact) {
    return (
      <div>
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[1.375rem] leading-tight">Today’s Bug Challenge</h2>
          <p className="label inline-flex shrink-0 items-center gap-1.5 text-red"><Flame className="size-4" aria-hidden /> {streak > 0 ? `${streak}-day streak` : 'Start a streak'}</p>
        </div>
        <div className="mt-4"><QuestionCard q={q} picked={picked ?? (played ? '__' : undefined)} onPick={pick} sourceName={sources[q.source]} /></div>
        {played && (
          <p className="mt-4 text-[1rem] text-ink-soft">
            {correct ? 'Right. See you tomorrow.' : 'Not today. A new question comes at midnight.'}{' '}
            <Link href="/practice/daily-challenge" className="font-semibold text-marker underline underline-offset-4">Share my result</Link>
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink pb-3">
        <p className="label !text-[0.75rem] text-muted">{date} · question {dailyIndex(day, pool.length) + 1} of {pool.length}</p>
        <p className="label inline-flex items-center gap-1.5 !text-[0.75rem] text-red"><Flame className="size-4" aria-hidden /> {streak}-day streak</p>
      </div>
      <ol className="mt-3 flex gap-1.5" aria-label="The last seven days">
        {last7.map((d) => {
          const h = state.history[d];
          return <li key={d} title={h === undefined ? 'Not played' : h ? 'Right' : 'Wrong'} className={cx('h-2 flex-1', h === undefined ? 'bg-rule' : h ? 'bg-green' : 'bg-red', d === day && 'outline outline-1 outline-offset-2 outline-ink')} />;
        })}
      </ol>
      <div className="mt-8">
        <QuestionCard q={q} picked={picked ?? (played ? '__' : undefined)} onPick={pick} sourceName={sources[q.source]} />
      </div>
      {played && (
        <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-8 border-2 border-ink bg-cream-raised p-5 sm:p-6">
          <p className="font-display text-2xl">{correct ? 'Right. See you tomorrow.' : 'Not today. A new question comes at midnight.'}</p>
          <p className="mt-1 text-ink-soft">Streak {streak} · best {Math.max(state.best, streak)}. Share your result to your story and challenge your batchmates.</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button onClick={share}><Share2 className="size-4" aria-hidden /> Share result</Button>
            <p className="label !text-[0.75rem] text-muted" aria-live="polite">{status}</p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
