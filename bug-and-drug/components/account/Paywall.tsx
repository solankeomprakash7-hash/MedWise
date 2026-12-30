import { Lock } from 'lucide-react';
import { ButtonLink } from '../ui';

export function Paywall({ title = 'Part of Pro', body, signedIn, next }: { title?: string; body: string; signedIn: boolean; next?: string }) {
  return (
    <div className="mt-8 rounded-[18px] border border-gold bg-gold-wash/40 p-5 sm:p-6">
      <p className="flex items-center gap-2 text-[1.0625rem] font-bold text-gold-ink"><Lock className="size-5" aria-hidden /> <span className="flex-1">{title}</span><span className="rounded-full bg-gold px-2.5 py-0.5 text-[0.8125rem] text-[#16181b]">Pro</span></p>
      <p className="mt-2 text-[1.0625rem]">{body}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <ButtonLink href="/pricing" variant="gold">Unlock Pro</ButtonLink>
        {!signedIn && <ButtonLink href={next ? `/account?next=${encodeURIComponent(next)}` : '/account'} variant="ghost">Already have Pro? Sign in</ButtonLink>}
      </div>
    </div>
  );
}
