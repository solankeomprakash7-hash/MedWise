import { cx } from '@/components/ui';
import { doseMarks, doseTiles, plain } from '@/lib/doseParts';

const clean = (s: string) => s.replace(/\s+/g, ' ').replace(/[\s,;.·:]+$/, '').trim();

/** Guideline text with its doses in bold. The words are exactly the guideline's. */
export function Marked({ text }: { text: string }) {
  return <>{doseMarks(text).map((p, i) => (p.mark ? <strong key={i} className="font-bold text-ink">{p.s}</strong> : p.s))}</>;
}

/** A regimen as a small chart: drug name, then a tile each for dose, route, how often and how long.
    Text that cannot be cut safely stays as the guideline's sentence with the doses in bold. */
export function DoseChart({ text, named = true }: { text: string; named?: boolean }) {
  const t = doseTiles(text, named);
  if (!t) return <p className="whitespace-pre-line text-[1.0625rem] leading-relaxed text-ink"><Marked text={text} /></p>;
  return (
    <div>
      {t.lines.map((l, i) => (
        <div key={i}>
          {l.join && <p className="my-2 flex items-center gap-2 text-[0.875rem] font-bold text-marker"><span className={cx('grid min-h-6 min-w-6 place-items-center rounded-full bg-marker-wash', l.join.length > 1 && 'px-2.5')}>{l.join.toLowerCase()}</span><span aria-hidden className="h-px flex-1 bg-rule" /></p>}
          {l.words && <p className="text-[1.1875rem] font-bold leading-snug text-ink">{clean(l.words)}</p>}{' '}
          <ul className="mt-1.5 flex flex-wrap gap-1.5">
            {l.parts.map((p, k) => (
              <li key={k} className={cx('min-w-[4.25rem] border rounded-[10px] px-3 py-1.5', p.kind === 'dose' ? 'border-ink bg-ink text-cream' : 'border-rule-strong bg-cream-raised text-ink')}>
                <span className="block text-[1.0625rem] font-bold leading-tight">{clean(p.s)}</span>{' '}
                <span className={cx('block text-[0.75rem] leading-tight', p.kind === 'dose' ? 'text-cream/80' : 'text-ink-soft')}>{plain(p)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {t.note && <p className="mt-2 text-[0.9375rem] leading-snug text-ink-soft"><Marked text={t.note} /></p>}
      {t.whole && <p className="mt-2.5 text-[1rem] text-ink-soft">How long: <strong className="font-bold text-ink">{t.whole}</strong></p>}
    </div>
  );
}
