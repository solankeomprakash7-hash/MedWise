import { BUSINESS } from '../data/business';
import { MessageCircle } from 'lucide-react';
import { track } from '../lib/track';

/** "Join the community": a WhatsApp group for learners. Shows nothing until the invite link is set in business.ts. */
export default function Community({ compact }: { compact?: boolean }) {
  if (!BUSINESS.whatsapp) return null;
  return (
    <a href={BUSINESS.whatsapp} target="_blank" rel="noopener noreferrer" onClick={() => track('join_community', { from: location.hash.split('/')[1] || 'home' })} className={`card ${compact ? 'p-4' : 'p-5'} flex gap-4 items-center group`}>
      <span className="w-11 h-11 rounded-md bg-[#e7f8ee] text-[#128c4a] flex items-center justify-center shrink-0"><MessageCircle size={22} /></span>
      <span className="flex-1 min-w-0">
        <span className="text-lg font-medium block">Join the MedWise ECG community</span>
        <span className="text-sm text-muted">A WhatsApp group to ask doubts, share tricky ECGs and hear about new modules first.</span>
      </span>
      <span className="btn-secondary shrink-0 max-sm:hidden">Join on WhatsApp</span>
    </a>
  );
}
