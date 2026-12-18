/* Who can open what. Pure functions, shared by pages and tests.
   Free: 'Pick a bug' on the Spectrum Matrix (the full grid and compare mode are paid), every drug and organism page, the first lessons of every module, the free case,
   the Daily Challenge, the Gram Stain Lab, the Mechanism Theatre, and tasters of the Quiz Bank, Flashcards and Build-a-Regimen.
   Pro (Founding Member or annual plan): everything. */
export type Viewer = { uid: string; email: string; pro: boolean; plan?: string; until?: string; admin: boolean };
export type AccessSettings = { freeLessonsPerModule: number; previewAllLessons: boolean };

export const FREE_SYNDROMES = 3;
export const FREE_FLASHCARD_DECKS = ['spectrum'];

/** Pro members, and the owner (ADMIN_EMAILS) so every lesson can be checked on the live site. */
export const hasFullAccess = (s: AccessSettings, v: Viewer | null) => s.previewAllLessons || !!v?.pro || !!v?.admin;
export const lessonOpen = (index: number, s: AccessSettings, v: Viewer | null) => index < s.freeLessonsPerModule || hasFullAccess(s, v);
export const caseOpen = (c: { free: boolean }, s: AccessSettings, v: Viewer | null) => c.free || hasFullAccess(s, v);

/** A plan counts while its end date is in the future. */
export const planActive = (until: string | undefined, now: Date) => !!until && until > now.toISOString();

/** Adds one year to the later of today and the current end date, so renewing early never loses days. */
export function extendYear(currentUntil: string | undefined, now: Date): string {
  const from = currentUntil && currentUntil > now.toISOString() ? new Date(currentUntil) : new Date(now);
  from.setUTCFullYear(from.getUTCFullYear() + 1);
  return from.toISOString();
}

export function isAdminEmail(email: string | undefined, list: string | undefined) {
  if (!email || !list) return false;
  return list.split(',').map((e) => e.trim().toLowerCase()).filter(Boolean).includes(email.toLowerCase());
}
