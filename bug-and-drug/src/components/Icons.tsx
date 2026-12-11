/** Original line icons, 24×24, 1.6 stroke. No emoji, no icon fonts. */
import type { SVGProps } from 'react';

const base = {
  width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none',
  stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round',
} as const;
type P = SVGProps<SVGSVGElement>;

/** Map: a petri dish with three colonies. */
export const MapIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="9" cy="10" r="1.6" /><circle cx="14.5" cy="9" r="1.1" /><circle cx="13" cy="14.5" r="2" /></svg>
);
/** Cards: two stacked collectible cards. */
export const CardsIcon = (p: P) => (
  <svg {...base} {...p}><rect x="7" y="4" width="11" height="15" rx="2" /><path d="M5 7.5v10A2.5 2.5 0 0 0 7.5 20H14" /><path d="M10 9.5h5M10 12.5h3" /></svg>
);
/** Missions: casualty bed with a pulse trace. */
export const MissionsIcon = (p: P) => (
  <svg {...base} {...p}><path d="M3 12h4l2-4 3 8 2-4h7" /><path d="M4 19h16" /></svg>
);
/** Hospital: building with a cross. */
export const HospitalIcon = (p: P) => (
  <svg {...base} {...p}><path d="M4 20V9l8-5 8 5v11" /><path d="M12 9.5v5M9.5 12h5" /><path d="M10 20v-3h4v3" /></svg>
);
/** Theatre: play triangle inside a ring. */
export const TheatreIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="8.5" /><path d="M10.2 8.8l5 3.2-5 3.2z" /></svg>
);
/** Path: a winding route with two stops. */
export const PathIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="6" cy="18" r="2" /><circle cx="18" cy="6" r="2" /><path d="M8 18h6a3 3 0 0 0 0-6h-4a3 3 0 0 1 0-6h6" /></svg>
);
/** Exam: a ticked answer sheet. */
export const ExamIcon = (p: P) => (
  <svg {...base} {...p}><rect x="5" y="3.5" width="14" height="17" rx="2" /><path d="M8.5 9l1.5 1.5L13 7.5M8.5 15h7" /></svg>
);
/** Decide: a signpost with two arms. */
export const DecideIcon = (p: P) => (
  <svg {...base} {...p}><path d="M12 3v18" /><path d="M12 6h6.5l2 2-2 2H12" /><path d="M12 12H5.5l-2 2 2 2H12" /></svg>
);
export const GearIcon = (p: P) => (
  <svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7" /></svg>
);
export const CloseIcon = (p: P) => (
  <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const CheckIcon = (p: P) => (
  <svg {...base} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);

export const tabIcons = { learn: PathIcon, practice: MissionsIcon, library: CardsIcon, decide: DecideIcon, path: PathIcon, exam: ExamIcon, map: MapIcon, cards: CardsIcon, missions: MissionsIcon, hospital: HospitalIcon, theatre: TheatreIcon, twobodies: TheatreIcon };
