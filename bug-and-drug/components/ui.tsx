import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import CountUp from './reactbits/CountUp';

const cx = (...c: (string | false | undefined | null)[]) => c.filter(Boolean).join(' ');
export { cx };

/** The MedWise five-segment ruler: a divider with one red segment and four ink hairlines. */
export function Ruler({ className, tone = 'ink' }: { className?: string; tone?: 'ink' | 'cream' }) {
  const line = tone === 'ink' ? 'bg-ink' : 'bg-cream';
  return (
    <div aria-hidden className={cx('flex items-end gap-1.5', className)}>
      <span className="h-[3px] w-10 bg-red" />
      {[0, 1, 2, 3].map((i) => (
        <span key={i} className={cx('h-px flex-1 opacity-60', line)} />
      ))}
    </div>
  );
}

type BtnProps = { variant?: 'primary' | 'secondary' | 'gold' | 'ghost' | 'bench'; size?: 'md' | 'lg'; className?: string; children: ReactNode };
const btnClass = ({ variant = 'primary', size = 'md', className }: Omit<BtnProps, 'children'>) =>
  cx(
    'inline-flex items-center justify-center gap-2 rounded-[8px] font-sans font-semibold tracking-[0.005em] [font-stretch:92%] transition-[background-color,color,box-shadow,transform] duration-200 select-none active:scale-[0.97]',
    size === 'md' ? 'min-h-11 px-5 text-[1rem]' : 'min-h-13 px-7 text-[1.0625rem]',
    variant === 'primary' && 'bg-marker text-white shadow-[0_1px_0_rgb(255_255_255/0.18)_inset,0_6px_16px_-8px_rgb(35_71_197/0.8)] hover:bg-marker-deep',
    variant === 'secondary' && 'border border-ink text-ink hover:bg-ink hover:text-cream',
    variant === 'gold' && 'bg-gold-wash text-gold-ink border border-gold hover:bg-gold hover:text-cream-raised',
    variant === 'bench' && 'border border-bench-rule text-bench-ink hover:border-bench-ink hover:bg-bench-raised',
    variant === 'ghost' && 'text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-marker',
    className,
  );

export function ButtonLink({ href, 'data-primary': primary, ...p }: BtnProps & { href: string; 'data-primary'?: boolean }) {
  return <Link href={href} data-primary={primary || undefined} className={btnClass(p)}>{p.children}</Link>;
}
export function Button({ variant, size, className, children, ...rest }: BtnProps & Omit<ComponentProps<'button'>, 'className' | 'children'>) {
  return <button className={btnClass({ variant, size, className })} {...rest}>{children}</button>;
}

export function Badge({ tone = 'ink', children, className }: { tone?: 'ink' | 'red' | 'gold' | 'green' | 'muted'; children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        'label inline-flex h-6 items-center gap-1 rounded-[4px] border px-2 !text-[0.75rem] whitespace-nowrap',
        tone === 'ink' && 'border-ink text-ink',
        tone === 'red' && 'border-red bg-red text-cream-raised',
        tone === 'gold' && 'border-gold bg-gold-wash text-gold-ink',
        tone === 'green' && 'border-green text-green',
        tone === 'muted' && 'border-rule-strong text-muted',
        className,
      )}
    >
      {children}
    </span>
  );
}

export function LevelBadge({ level }: { level: string }) {
  return <Badge tone={level === 'Foundation' ? 'green' : level === 'Core' ? 'ink' : 'red'}>{level}</Badge>;
}

export function Kicker({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cx('label text-red', className)}>{children}</p>;
}

export function SectionHeading({ kicker, title, intro, className }: { kicker: string; title: ReactNode; intro?: ReactNode; className?: string }) {
  return (
    <div className={cx('max-w-2xl', className)}>
      <Kicker>{kicker}</Kicker>
      <h2 className="mt-3 text-3xl sm:text-4xl">{title}</h2>
      {intro && <p className="mt-3 text-ink-soft">{intro}</p>}
    </div>
  );
}

export function StatTile({ value, label }: { value: ReactNode; label: string }) {
  return (
    <div className="border-t border-ink pt-3">
      <div className="font-display text-4xl font-semibold tabular-nums sm:text-5xl">
        {typeof value === 'number' ? (
          <>
            <span className="sr-only">{value}</span>
            <span aria-hidden><CountUp to={value} decimals={Number.isInteger(value) ? 0 : 1} duration={1.4} trigger="view" /></span>
          </>
        ) : value}
      </div>
      <div className="label mt-1 text-muted">{label}</div>
    </div>
  );
}

export function Container({ children, className, narrow }: { children: ReactNode; className?: string; narrow?: boolean }) {
  return <div className={cx('mx-auto w-full px-5 sm:px-8', narrow ? 'max-w-3xl' : 'max-w-6xl', className)}>{children}</div>;
}
