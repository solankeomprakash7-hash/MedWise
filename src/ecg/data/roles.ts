// Who the learner is, asked on the first visit. It only changes what the app suggests first; every page stays open
// to everyone on their plan.
export type Role = 'student' | 'intern' | 'resident' | 'physician' | 'other';
/** A step on a learner's suggested path: a lab module, a library page, or another part of the app. */
export type Step = { kind: 'module'; id: string } | { kind: 'page'; href: string; title: string; note: string };

export const ROLES: { id: Role; label: string; who: string; goal: string; path: Step[] }[] = [
  { id: 'student', label: 'MBBS student', who: 'Pre-clinical or clinical years', goal: 'Build ECG from zero: what each wave means and how to read in order.',
    path: [{ kind: 'module', id: 'waves' }, { kind: 'module', id: 'sinus' }, { kind: 'page', href: 'library/how-to-read', title: 'How to read an ECG: the 9 steps', note: 'Library · 5 min' },
      { kind: 'module', id: 'avblock' }, { kind: 'module', id: 'read' }, { kind: 'page', href: 'mcq', title: 'NEET-PG style ECG questions', note: 'Single best answer, explained' }] },
  { id: 'intern', label: 'Intern', who: 'House officer or junior doctor', goal: 'Get ward-ready: the rhythms and blocks you will meet on call, and what to do.',
    path: [{ kind: 'page', href: 'placement', title: 'Placement test', note: '10 min · finds your level' }, { kind: 'module', id: 'sinus' }, { kind: 'module', id: 'svt' },
      { kind: 'module', id: 'avblock' }, { kind: 'module', id: 'ventricular' }, { kind: 'module', id: 'acs' }, { kind: 'page', href: 'mcq', title: 'NEET-PG style ECG questions', note: 'Single best answer, explained' }] },
  { id: 'resident', label: 'Resident', who: 'Postgraduate trainee', goal: 'Emergencies, STEMI equivalents and mimics, at exam and casualty pace.',
    path: [{ kind: 'page', href: 'placement', title: 'Placement test', note: '10 min · finds your level' }, { kind: 'module', id: 'acs' }, { kind: 'module', id: 'mimics' },
      { kind: 'module', id: 'ventricular' }, { kind: 'module', id: 'metabolic' }, { kind: 'page', href: 'exam', title: 'Exam paper', note: 'Timed, marked at the end' }] },
  { id: 'physician', label: 'Physician', who: 'Consultant, specialist or general practitioner', goal: 'A fast refresher on the ECGs that change management, with real examples.',
    path: [{ kind: 'page', href: 'library/stemi-or-mimic', title: 'STEMI or mimic?', note: 'Library · 5 min' }, { kind: 'module', id: 'acs' }, { kind: 'module', id: 'mimics' },
      { kind: 'module', id: 'cases' }, { kind: 'page', href: 'emergency', title: 'Emergency mode', note: '30 seconds per ECG' }] },
  { id: 'other', label: 'Other healthcare professional', who: 'Nurse, paramedic, ECG technician, physician associate', goal: 'Recognise a normal ECG and the rhythms that need help now.',
    path: [{ kind: 'module', id: 'waves' }, { kind: 'module', id: 'sinus' }, { kind: 'page', href: 'library/narrow-tachycardia', title: 'Fast and narrow: which rhythm?', note: 'Library · 5 min' },
      { kind: 'module', id: 'ventricular' }, { kind: 'page', href: 'library/how-to-read', title: 'How to read an ECG: the 9 steps', note: 'Library · 5 min' }] },
];
export const roleBy = (r?: string | null) => ROLES.find(x => x.id === r);
