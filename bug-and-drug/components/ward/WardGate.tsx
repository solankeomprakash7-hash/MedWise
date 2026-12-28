'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';

const KEY = 'bd_ward_terms_v2'; // v2: the terms now cover Surgery and Paediatrics too, so everyone accepts once more
export const WARD_DISCLAIMER = 'These are recommendations as given in published guidelines, for education only. The treating clinician’s judgement remains final.';

/** Terms and disclaimer popup shown once per device before any part of Ward mode (Medicine, Surgery, Paediatrics) opens. */
export function WardGate({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [ticked, setTicked] = useState(false);
  useEffect(() => {
    let ok = false;
    try { ok = localStorage.getItem(KEY) === '1'; } catch { /* private mode: ask every visit */ }
    setOpen(!ok);
  }, []);
  const accept = () => { try { localStorage.setItem(KEY, '1'); } catch { /* */ } setOpen(false); };

  return (
    <>
      <p className="mb-5 rounded-[8px] border border-gold/40 bg-gold/10 px-4 py-3 text-sm leading-snug">{WARD_DISCLAIMER}</p>
      {children}
      {open && createPortal(
        <div role="dialog" aria-modal="true" aria-labelledby="ward-terms-title" className="fixed inset-0 z-[80] flex items-end justify-center bg-black/70 p-3 sm:items-center">
          <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-[10px] bg-cream p-6 text-ink shadow-2xl">
            <h2 id="ward-terms-title" className="text-2xl">Before you open Ward mode</h2>
            <ul className="mt-3 grid list-disc gap-2 pl-5 text-ink-soft">
              <li>Ward mode (Medicine, Surgery and Paediatrics) shows what published guidelines such as ICMR, IAP and WHO recommend. It is for <strong>education only</strong>.</li>
              <li>It is not a prescription and not medical advice. The <strong>treating clinician’s judgement remains final</strong>.</li>
              <li>Check every dose, especially for a child, before it is given. Follow your local antibiogram, hospital policy and treating consultant.</li>
              <li>Do not use it to treat yourself or anyone else without a doctor.</li>
            </ul>
            <label className="mt-5 flex min-h-11 cursor-pointer items-start gap-3">
              <input type="checkbox" checked={ticked} onChange={(e) => setTicked(e.target.checked)} className="mt-1 size-5 shrink-0 accent-[#5b47d6]" />
              <span className="leading-snug">I have read and accept the <Link href="/terms" className="underline">Terms and conditions</Link> and this disclaimer.</span>
            </label>
            <button type="button" disabled={!ticked} onClick={accept} className="mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-[8px] bg-ink font-semibold text-cream disabled:opacity-40">I agree, open Ward mode</button>
            <Link href="/" className="mt-2 inline-flex min-h-11 w-full items-center justify-center text-sm text-muted underline">Go back</Link>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
