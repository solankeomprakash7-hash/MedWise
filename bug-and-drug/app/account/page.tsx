import type { Metadata } from 'next';
import { CheckCircle2 } from 'lucide-react';
import { SignIn } from '@/components/account/SignIn';
import { SignOut } from '@/components/account/SignOut';
import { Badge, ButtonLink, Container } from '@/components/ui';
import { adminConfigured } from '@/lib/server/firebaseAdmin';
import { getViewer } from '@/lib/server/viewer';
import { loadSettings } from '@/lib/content';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false } };

const fmt = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '');

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ next?: string; welcome?: string }> }) {
  const sp = await searchParams;
  const v = await getViewer();
  const next = sp.next?.startsWith('/') ? sp.next : '/account';
  return (
    <Container narrow className="py-10 sm:py-14">
      {!v ? (
        <>
          <h1 className="sr-only">Sign in to Bug &amp; Drug</h1>
          {!adminConfigured() && <p className="mx-auto mb-6 max-w-md border-l-[3px] border-gold bg-gold-wash/40 px-4 py-2">Accounts open soon. Until then, your progress is saved on this device.</p>}
          <SignIn next={next} />
          <p className="mx-auto mt-3 max-w-md text-center text-[1rem] text-ink-soft">Signing in keeps your lessons, scores and streak on every device, and unlocks the full plan once you have it.</p>
        </>
      ) : (
        <>
          <h1 className="mt-3 text-4xl sm:text-5xl">Your account</h1>
          {sp.welcome && v.pro && (
            <p className="mt-6 flex items-start gap-3 border-l-[3px] border-green bg-green/5 px-4 py-3 text-[1.0625rem]"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-green" aria-hidden /> Welcome{v.plan === 'founding' ? ', Founding Member' : ''}. Everything is unlocked.</p>
          )}
          <dl className="mt-8 divide-y divide-rule border-y border-rule">
            <div className="flex flex-wrap items-center justify-between gap-3 py-4"><dt className="label !text-[0.75rem] text-muted">Signed in as</dt><dd>{v.email}</dd></div>
            <div className="flex flex-wrap items-center justify-between gap-3 py-4">
              <dt className="label !text-[0.75rem] text-muted">Plan</dt>
              <dd>{v.pro ? <span className="flex items-center gap-2"><Badge tone="gold">{v.plan === 'founding' ? 'Founding Member' : v.plan === 'code' ? 'Full plan (access code)' : 'Annual'}</Badge> until {fmt(v.until)}</span> : <Badge tone="muted">Free</Badge>}</dd>
            </div>
          </dl>
          <div className="mt-8 flex flex-wrap gap-3">
            {v.admin && <ButtonLink href="/admin" variant="secondary">Admin dashboard</ButtonLink>}
            {!v.pro && loadSettings().showPricing && <ButtonLink href="/pricing" variant="gold">Get the full plan</ButtonLink>}
            {!v.pro && <ButtonLink href="/pricing#code" variant="secondary">Use an access code</ButtonLink>}
            <ButtonLink href="/learn" variant="secondary">Continue learning</ButtonLink>
            <SignOut />
          </div>
          <p className="mt-8 text-[1rem] text-muted">Your progress syncs to this account automatically. Plans do not renew on their own: you will never be charged without paying again yourself.</p>
        </>
      )}
    </Container>
  );
}
