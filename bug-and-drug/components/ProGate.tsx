'use client';
/* Shows its children to members with the full plan; everyone else sees the lock card. */
import { useEffect, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { usePlan } from '@/lib/plan';
import { Paywall } from './account/Paywall';

export function ProGate({ children, title, body, free }: { children: ReactNode; title?: string; body: string; free?: boolean }) {
  const plan = usePlan();
  const path = usePathname();
  const open = free || plan.pro;
  // A link to a section (#adjust, #calc) arrives before this content exists, so go there once it does.
  useEffect(() => {
    if (!open || !/^#[a-z-]+$/.test(location.hash)) return;
    const t = setTimeout(() => document.querySelector(location.hash)?.scrollIntoView(), 300);
    return () => clearTimeout(t);
  }, [open]);
  if (open) return <>{children}</>;
  if (!plan.ready) return <div aria-busy className="mt-8 h-40 animate-pulse rounded-[14px] bg-paper" />;
  return <Paywall title={title} body={body} signedIn={plan.signedIn} next={path} />;
}
