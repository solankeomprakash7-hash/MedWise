import { BUSINESS } from '../data/business';
import { ArrowRight, MessageCircle } from 'lucide-react';

export const FOUNDER_PHOTO = '/brand/founder.webp';

/** Small round photo of the founder; links to the About page. Used in the header on every screen. */
export function FounderAvatar() {
  return (
    <a href="#/about" className="relative shrink-0 rounded-full ring-2 ring-accent-soft hover:ring-accent transition-shadow" aria-label="About MedWise: meet Dr Omprakash" title="Meet the founder">
      <img src={FOUNDER_PHOTO} alt="" width={480} height={480} className="w-9 h-9 rounded-full object-cover" />
    </a>
  );
}

/** A personal note from the founder, shown at the top of Home and on the first-visit welcome. */
export function FounderNote({ first }: { first?: boolean }) {
  return (
    <div className="card p-4 md:p-5 flex gap-4 items-start shadow-[inset_3px_0_0_var(--color-accent)]">
      <a href="#/about" className="shrink-0" aria-label="Read Dr Omprakash's story">
        <img src={FOUNDER_PHOTO} alt="Dr Omprakash Solanke" width={480} height={480} className="w-14 h-14 md:w-16 md:h-16 rounded-full object-cover ring-4 ring-accent-soft" />
      </a>
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <p className="text-[15px] md:text-base leading-relaxed">
          <span className="font-medium">Hi, I'm Dr Omprakash 👋</span> a DNB Medicine resident.{' '}
          {first ? 'I built MedWise ECG because I wished I\'d had it when ECGs scared me. Tell me who you are and I\'ll show you where to start.'
            : 'I built this course because I wished I\'d had it. If anything is unclear, tell me; I read every message.'}
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium">
          <a href="#/about" className="link inline-flex items-center gap-1">Read my story<ArrowRight size={14} /></a>
          {!first && BUSINESS.whatsapp && <a href={BUSINESS.whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#128c4a] hover:underline"><MessageCircle size={14} />Talk to me on WhatsApp</a>}
        </div>
      </div>
    </div>
  );
}
