'use client';
import Link from 'next/link';
import type { MouseEvent, ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import Carousel from './reactbits/Carousel';

export type Option = { id: string; href: string; kicker: ReactNode; title: string; sub?: string; summary: string; meta?: ReactNode; cta?: string };

/** Swipe through choices one at a time. Tapping a side card brings it to the front; tapping the
    front card opens it. */
export function OptionCarousel({ options, label }: { options: Option[]; label: string }) {
  const guard = (e: MouseEvent<HTMLAnchorElement>) => {
    const slide = e.currentTarget.closest('.carousel-slide') as HTMLElement | null;
    if (slide && slide.dataset.current !== 'true') e.preventDefault();
  };
  const slides = options.map((o) => (
    <Link key={o.id} href={o.href} onClick={guard} draggable={false} className="group flex h-full w-full flex-col bg-cream-raised p-6 text-left text-ink">
      <span className="label !text-[0.75rem] text-red">{o.kicker}</span>
      <span className="mt-3 font-display text-[1.75rem] font-extrabold leading-[1.02] tracking-[-0.02em] [font-stretch:88%]">{o.title}</span>
      {o.sub && <span className="mt-1 text-[0.9375rem] text-muted">{o.sub}</span>}
      <span className="mt-3 line-clamp-5 shrink-0 font-serif text-[1.0625rem] leading-snug text-ink-soft">{o.summary}</span>
      <span className="flex-1" />
      {o.meta && <span className="label mt-3 !text-[0.75rem] text-muted">{o.meta}</span>}
      <span className="mt-4 inline-flex items-center gap-1.5 font-semibold text-red">{o.cta ?? 'Open'} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden /></span>
    </Link>
  ));
  return (
    <div aria-label={label} className="mt-8 overflow-x-clip py-2">
      <Carousel
        items={slides}
        baseWidth={340}
        aspectRatio={0.86}
        peek={0.18}
        gap={16}
        radius={16}
        frame={false}
        effect="tilt"
        indicator="dots"
        arrows
        loop
        draggable
        theme="light"
        style={{ margin: '0 auto' }}
      />
    </div>
  );
}
