import { Lock } from 'lucide-react';
import { ButtonLink } from '../ui';

export function Paywall({ title = 'Part of the full plan', body, signedIn, next }: { title?: string; body: string; signedIn: boolean; next?: string }) {
  return (
    <div className="mt-8 border-2 border-gold bg-gold-wash/40 p-5 sm:p-6">
      <p className="label flex items-center gap-2 !text-[0.75rem] text-gold-ink"><Lock className="size-4" aria-hidden /> {title}</p>
      <p className="mt-2 text-[1.0625rem]">{body}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <ButtonLink href="/pricing" variant="gold">See the Founding Member offer</ButtonLink>
        {!signedIn && <ButtonLink href={next ? `/account?next=${encodeURIComponent(next)}` : '/account'} variant="ghost">Already a member? Sign in</ButtonLink>}
      </div>
    </div>
  );
}
