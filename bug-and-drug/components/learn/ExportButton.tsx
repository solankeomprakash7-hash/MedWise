'use client';
import { useState } from 'react';
import { ImageDown } from 'lucide-react';
import { shareCard, type CardContent } from './shareImage';

export function ExportButton({ content, filename, label = 'Export for Instagram' }: { content: CardContent; filename: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  return (
    <button
      type="button"
      disabled={state === 'busy'}
      onClick={async () => { setState('busy'); await shareCard(content, filename); setState('done'); setTimeout(() => setState('idle'), 2500); }}
      className="label mt-6 inline-flex min-h-11 items-center gap-2 border border-gold px-4 !text-[0.62rem] text-gold hover:bg-gold hover:text-ink disabled:opacity-60"
    >
      <ImageDown className="size-4" aria-hidden />
      {state === 'busy' ? 'Making the image…' : state === 'done' ? 'Saved · 1080 × 1350' : label}
    </button>
  );
}
