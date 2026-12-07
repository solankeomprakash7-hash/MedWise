/** Small original line icons for resistance powers and adverse effects (24×24). No emoji. */
import type { ReactNode } from 'react';

const P: Record<string, ReactNode> = {
  // powers
  penicillinase: <><path d="M6 8h7l3 4-3 4H6l3-4z" /><path d="M15 6l4 12" /></>,
  esbl: <><path d="M5 9h6l2 3-2 3H5l2-3z" /><path d="M14 5l5 14M17 5l3 9" /></>,
  ampc: <><path d="M5 9h6l2 3-2 3H5l2-3z" /><path d="M16 7v10M13 10l3-3 3 3" /></>,
  carbapenemase: <><path d="M4 12a5 5 0 0 1 10 0 5 5 0 0 1-10 0z" /><path d="M15 5l5 14" /></>,
  oxa: <><circle cx="9" cy="12" r="4.5" /><path d="M15 5l5 14" /></>,
  l1: <><path d="M5 6h10v12H5z" /><path d="M8 10h4M8 14h4M17 5l3 14" /></>,
  mecA: <><path d="M12 3l7 4v5c0 4-3 7-7 9-4-2-7-5-7-9V7z" /><path d="M9 12h6" /></>,
  pbp5: <><path d="M12 3l7 4v5c0 4-3 7-7 9-4-2-7-5-7-9V7z" /><path d="M10 9v6M14 9v6" /></>,
  vanA: <><path d="M6 8l4 4-4 4M18 8l-4 4 4 4" /><path d="M10 12h4" strokeDasharray="1.5 2" /></>,
  efflux: <><rect x="8" y="4" width="8" height="16" rx="3" /><path d="M12 8v8M9.5 10.5L12 8l2.5 2.5" /><path d="M4 12h2M18 12h2" /></>,
  porin: <><path d="M3 6h7v12H3M21 6h-7v12h7" /><path d="M10 12h4" /></>,
  gyrA: <><path d="M7 4c6 4 4 12 10 16M17 4c-6 4-4 12-10 16" /><path d="M9 8h6M9 16h6" /></>,
  intracellular: <><circle cx="12" cy="12" r="8" /><circle cx="13" cy="13" r="2.4" /><circle cx="9" cy="9" r="1.6" /></>,
  nowall: <><path d="M6 10c0-4 5-6 8-4 4 0 5 5 3 8 0 4-5 5-8 3-4 0-5-4-3-7z" strokeDasharray="2.5 2" /></>,
  spore: <><path d="M4 12a4 4 0 0 1 4-4h6a4 4 0 0 1 0 8H8a4 4 0 0 1-4-4z" /><ellipse cx="16" cy="12" rx="2.5" ry="3.2" /></>,
  capsule: <><circle cx="12" cy="12" r="4" /><circle cx="12" cy="12" r="8" strokeDasharray="2 2.5" /></>,
  biofilm: <><path d="M3 18c3-2 5 1 9-1s6 1 9-1" /><circle cx="8" cy="12" r="2" /><circle cx="14" cy="10" r="2" /><circle cx="17" cy="14" r="1.6" /></>,
  toxin: <><path d="M12 4l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z" /></>,
  // adverse
  nephro: <><path d="M9 4c-4 0-5 5-4 9s3 7 6 6c2-1 1-4 0-5s0-3 1-4-1-6-3-6z" /><path d="M15 4c4 0 5 5 4 9" /></>,
  oto: <><path d="M8 9a5 5 0 0 1 10 0c0 3-3 4-3 7a3 3 0 0 1-6 0" /><path d="M11 9a2 2 0 0 1 4 0" /></>,
  qt: <><path d="M3 12h4l2-5 3 10 2-5h7" /></>,
  cdiff: <><path d="M6 5c0 4 12 3 12 7s-12 3-12 7" /><path d="M9 19h6" /></>,
  rash: <><circle cx="8" cy="9" r="1.4" /><circle cx="14" cy="7" r="1.4" /><circle cx="16" cy="13" r="1.4" /><circle cx="10" cy="15" r="1.4" /><circle cx="6" cy="14" r="1" /></>,
  seizure: <><path d="M13 3l-6 10h5l-1 8 6-10h-5z" /></>,
  marrow: <><circle cx="8" cy="9" r="3" /><circle cx="15" cy="14" r="3" /><circle cx="16" cy="6" r="1.5" /></>,
  hepato: <><path d="M4 9c3-4 13-4 16 0-1 5-6 8-10 8-3-1-6-4-6-8z" /></>,
  tendon: <><path d="M8 3c0 6 3 9 3 13M16 3c0 6-3 9-3 13" /><path d="M7 20h10" /></>,
  neuro: <><path d="M12 3v6M12 9l-5 5M12 9l5 5M7 14l-2 6M17 14l2 6M12 9v11" /></>,
  photo: <><circle cx="12" cy="12" r="4" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2" /></>,
  gi: <><path d="M8 4v4c0 3 8 2 8 6s-6 3-6 6" /></>,
  redman: <><circle cx="12" cy="9" r="4" /><path d="M5 21c1-4 4-6 7-6s6 2 7 6" /><path d="M10 9h.01M14 9h.01" /></>,
  hyperk: <><path d="M6 5v14M6 12l6-7M6 12l6 7" /><path d="M16 9v6M13 12h6" /></>,
  serotonin: <><circle cx="12" cy="12" r="3" /><path d="M12 3v4M12 17v4M3 12h4M17 12h4" /></>,
  disulfiram: <><path d="M8 3h8l-1 7a3 3 0 0 1-6 0z" /><path d="M12 13v6M8 21h8" /><path d="M4 4l16 16" /></>,
  biliary: <><path d="M8 4c-3 6 0 13 5 15 4-1 5-5 3-8l-4-4" /><circle cx="12" cy="15" r="1.3" /></>,
  phlebitis: <><path d="M4 16c4-1 6-6 10-7s5 1 6 3" /><path d="M14 9l-2-4" /></>,
  oesophagus: <><path d="M10 3v8c0 3 4 3 4 6v4" /><circle cx="12" cy="9" r="1.6" /></>,
  lung: <><path d="M12 4v7M12 11c-2 0-3-2-5-1s-3 7-2 9 5 0 6-3M12 11c2 0 3-2 5-1s3 7 2 9-5 0-6-3" /></>,
};

export function FactIcon({ id, size = 22, className }: { id: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {P[id] ?? <circle cx="12" cy="12" r="6" />}
    </svg>
  );
}
