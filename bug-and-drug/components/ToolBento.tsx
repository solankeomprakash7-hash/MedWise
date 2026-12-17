'use client';
import type { CSSProperties, ReactNode } from 'react';
import {
  ArrowRight, BookOpen, CalendarCheck, FlaskConical, Layers, ListChecks, Microscope, Pill, Puzzle, Stethoscope, Theater, UsersRound,
} from 'lucide-react';
import MagicBento, { type MagicBentoItem } from './reactbits/MagicBento';
import { withBase } from '@/lib/base';

const ICONS = {
  case: UsersRound, daily: CalendarCheck, quiz: ListChecks, cards: Layers, gram: Microscope, theatre: Theater,
  regimen: Puzzle, learn: BookOpen, practice: FlaskConical, ward: Stethoscope, drug: Pill,
} as const;

export type BentoTile = {
  href: string;
  title: string;
  summary: string;
  /** A short count or fact shown top right, e.g. "6 patients". */
  meta?: string;
  icon: keyof typeof ICONS;
  /** Big tiles get a larger title and a giant number. */
  big?: { figure: string; caption: string };
  cols?: number;
  rows?: number;
};

/** Bench (dark) or report paper (light), matched to the site's own colours. */
const SKINS: Record<'bench' | 'paper', { theme: 'dark' | 'light'; glow: string; style: CSSProperties; text: string; muted: string; accent: string }> = {
  bench: {
    theme: 'dark',
    glow: '#e2a23a',
    text: 'text-bench-ink',
    muted: 'text-bench-muted',
    accent: 'text-agar',
    style: {
      '--mb-surface': 'linear-gradient(180deg, #1c1e21 0%, #151619 100%)',
      '--mb-edge': 'rgba(236, 232, 222, 0.09)',
    } as CSSProperties,
  },
  paper: {
    theme: 'light',
    glow: '#b0202e',
    text: 'text-ink',
    muted: 'text-ink-soft',
    accent: 'text-red',
    style: {
      '--mb-surface': 'linear-gradient(180deg, #fbfaf7 0%, #f3f1ec 100%)',
      '--mb-edge': 'rgba(22, 24, 27, 0.12)',
    } as CSSProperties,
  },
};

function Tile({ t, skin }: { t: BentoTile; skin: (typeof SKINS)['bench'] }): ReactNode {
  const Icon = ICONS[t.icon];
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className={`flex items-center justify-between gap-3 ${skin.muted}`}>
        <Icon className={`size-6 ${skin.accent}`} strokeWidth={1.7} aria-hidden />
        {t.meta && <span className="label !text-[0.75rem]">{t.meta}</span>}
      </div>
      {t.big && (
        <div className="my-auto py-4">
          <p className={`font-display text-[4.5rem] font-black leading-[0.9] tracking-[-0.04em] [font-stretch:112%] sm:text-[6.5rem] ${skin.accent}`}>{t.big.figure}</p>
          <p className={`mt-2 font-serif text-[1.0625rem] italic ${skin.muted}`}>{t.big.caption}</p>
        </div>
      )}
      <div className={t.big ? '' : 'mt-auto pt-5'}>
        <h2 className={`font-display font-extrabold leading-[1.02] tracking-[-0.02em] [font-stretch:88%] ${skin.text} ${t.big ? 'text-[2rem] sm:text-[2.5rem]' : 'text-[1.5rem]'}`}>{t.title}</h2>
        <p className={`mt-2 font-serif text-[1rem] leading-snug ${skin.muted}`}>{t.summary}</p>
        <span className={`mt-3 inline-flex items-center gap-1.5 text-[0.875rem] font-semibold ${skin.accent}`}>
          Open <ArrowRight className="size-4" aria-hidden />
        </span>
      </div>
    </div>
  );
}

export function ToolBento({ tiles, skin = 'bench', columns = 3, rowHeight = 230 }: { tiles: BentoTile[]; skin?: 'bench' | 'paper'; columns?: number; rowHeight?: number }) {
  const s = SKINS[skin];
  const items: MagicBentoItem[] = tiles.map((t) => ({
    id: t.href,
    title: t.title,
    href: withBase(t.href),
    content: <Tile t={t} skin={s} />,
    colSpan: t.cols,
    rowSpan: t.rows,
  }));
  return (
    <MagicBento
      items={items}
      columns={columns}
      rowHeight={rowHeight}
      gap={12}
      radius={16}
      theme={s.theme}
      glowColor={s.glow}
      enableBorderGlow
      enableSpotlight
      spotlightRadius={320}
      enableStars={skin === 'bench'}
      particleCount={10}
      enableTilt={false}
      enableMagnetism={false}
      clickEffect
      intro
      style={s.style}
    />
  );
}
