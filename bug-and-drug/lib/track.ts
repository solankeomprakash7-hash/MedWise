'use client';
/* Anonymous usage counts for the admin page: visits by source, lessons completed, and questions answered or missed.
   Nothing personal is sent: no name, no email, no device id. */
import { readUtm } from './utm';
import { withBase } from './base';

type Event = { e: 'audience_toggle'; v: 'student' | 'clinician' } | { e: 'visit'; src: string } | { e: 'lesson'; key: string } | { e: 'answer'; q: string; right: boolean };

function send(ev: Event) {
  try {
    const body = JSON.stringify(ev);
    if (navigator.sendBeacon?.(new URL(withBase('/api/track'), location.origin), new Blob([body], { type: 'application/json' }))) return;
    fetch(withBase('/api/track'), { method: 'POST', body, keepalive: true }).catch(() => {});
  } catch { /* never let counting break the page */ }
}

/** Once per browser session: where did this visit come from? */
export function trackVisit() {
  try {
    if (sessionStorage.getItem('mw-bd-v')) return;
    sessionStorage.setItem('mw-bd-v', '1');
    const q = new URLSearchParams(location.search);
    const first = readUtm();
    send({ e: 'visit', src: q.get('utm_source') || first?.utm_source || first?.ref || 'direct' });
  } catch { /* storage blocked */ }
}

export const trackLesson = (key: string) => send({ e: 'lesson', key });
/** `q` is a quiz-bank key (quizId:questionId) or, from a lesson page, `module/lesson#questionId`. */
export const trackAnswer = (q: string, right: boolean) => send({ e: 'answer', q, right });

/** Student / Clinician switch on the home page. */
export const trackAudience = (v: 'student' | 'clinician') => send({ e: 'audience_toggle', v });
