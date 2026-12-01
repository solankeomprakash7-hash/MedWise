import { BUSINESS } from '../data/business';
import { MessageCircle, Mail, HeartPulse } from 'lucide-react';

/** About: who builds MedWise and why. Written in the founder's own voice. */
export default function About() {
  return (
    <article className="flex flex-col gap-8 max-w-3xl">
      <div className="flex flex-col gap-3">
        <p className="eyebrow eyebrow-dot">About MedWise</p>
        <h1 className="text-3xl md:text-[42px] leading-tight">Built by a resident, for the version of me who was scared of ECGs</h1>
      </div>

      <div className="card p-5 md:p-7 flex flex-col gap-4 text-[17px] leading-relaxed">
        <div className="flex items-center gap-4">
          <img src="/brand/founder.webp" alt={`${BUSINESS.legalName}, smiling, in a white coat with a stethoscope`} width={480} height={480} className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover shrink-0 ring-4 ring-accent-soft" />
          <div><p className="text-lg font-medium">{BUSINESS.legalName}</p><p className="text-sm text-muted">DNB Medicine resident · founder of MedWise</p></div>
        </div>
        <p>Hi, I'm Omprakash. I'm a DNB Medicine resident, and I build the learning tools I wished I'd had.</p>
        <p>Like most of us, I learnt ECGs from thick textbooks, blurry photocopies and a senior's quick "it's obviously an inferior MI" during a busy night. I could recite criteria for an exam, but standing next to a sick patient with a fresh tracing in my hand, my mind would go blank.</p>
        <p>What finally helped was understanding <em>why</em> each wave looks the way it does: the heart firing, the current spreading, every lead watching it from its own angle. Once that clicked, the ECG stopped being a list of patterns to memorise and became something I could reason through, calmly, one step at a time.</p>
        <p>MedWise ECG is my attempt to give you that click sooner. A moving heart you can slow down and step through, real 12-lead ECGs to practise on, and short lessons that tell you what to do next, not just what it's called. It's built around how we actually work: on a phone, between duties, with ten minutes to spare.</p>
        <p>I'm still a resident. I build this alongside my duties, so it grows a little every week, and much of it comes from what learners ask me. If something is unclear, wrong, or missing, please tell me. I read every message.</p>
        <p className="font-medium">Thank you for learning with MedWise. I hope it makes your next ECG a little less frightening.</p>
        <p className="text-muted">— Dr Omprakash</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        {[['Understand, don\'t memorise', 'Every pattern explained from the heart\'s electrical story.'],
          ['Practise on real ECGs', 'Real 12-lead recordings, read step by step, with feedback.'],
          ['Ready for the bedside', 'What it means for the patient and what to do next.']].map(([t, d]) =>
          <div key={t} className="card p-4"><HeartPulse size={20} className="text-accent-ink" /><p className="font-medium mt-2">{t}</p><p className="text-sm text-muted mt-1">{d}</p></div>)}
      </div>

      <div className="card p-5 md:p-6 flex flex-col gap-3">
        <h2 className="text-xl">Say hello</h2>
        <p className="text-muted">Doubts, suggestions, a tricky ECG you'd like explained, or just to tell me how it's going.</p>
        <div className="flex flex-wrap gap-3">
          {BUSINESS.whatsapp && <a className="btn-primary max-sm:w-full" href={BUSINESS.whatsapp} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} />Join the WhatsApp community</a>}
          <a className="btn-secondary max-sm:w-full" href={`mailto:${BUSINESS.email}`}><Mail size={18} />Email me</a>
        </div>
      </div>
    </article>
  );
}
