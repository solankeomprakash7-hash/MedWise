import Link from 'next/link';
import { TB_TONE, tbTone, type TbEntry } from '@/lib/tb';

/** A regimen or combination written as a sum of coloured drug codes: Bdq + Pa + Lzd + Mfx. Each code opens its page. */
export function TbFormula({ parts, all, size = 'md', onDark = false }: { parts: string[]; all: Map<string, TbEntry>; size?: 'md' | 'lg'; onDark?: boolean }) {
  const big = size === 'lg';
  return (
    <p className="flex flex-wrap items-center gap-1.5">
      {parts.map((id, i) => {
        const e = all.get(id);
        if (!e) return null;
        return (
          <span key={id} className="contents">
            {i > 0 && <span aria-hidden className={`font-display font-black ${big ? 'text-[1.5rem]' : 'text-[1.125rem]'} ${onDark ? 'text-bench-muted' : 'text-muted'}`}>+</span>}
            <Link
              href={`/reference/tb/${e.id}`}
              title={e.name}
              className={`inline-flex items-center rounded-[8px] font-display font-extrabold tracking-[-0.01em] transition-transform hover:-translate-y-0.5 ${TB_TONE[tbTone(e)].chip} ${big ? 'min-h-12 px-3.5 text-[1.375rem]' : 'min-h-9 px-2.5 text-[1.0625rem]'}`}
            >
              {e.abbr}
            </Link>
          </span>
        );
      })}
    </p>
  );
}
