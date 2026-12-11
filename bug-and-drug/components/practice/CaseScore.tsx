'use client';
import { KEYS, useStore } from '@/lib/store';

const NONE: Record<string, { best: number; plays: number }> = {};
export function CaseScore({ id }: { id: string }) {
  const s = useStore(KEYS.cases, NONE)[id];
  return s ? <span className="text-green"> · best {s.best}</span> : null;
}
