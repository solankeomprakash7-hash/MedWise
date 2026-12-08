/** Reviewer preview: open /ecg#/preview on a device to see draft ECGs and lessons that wait for clinical review
 *  (#/preview-off hides them again). Learners never see drafts. Kept in its own file so course data can use it
 *  without importing the rest of the app logic. */
export const PREVIEW = (() => { try { return localStorage.getItem('medwise-preview') === '1'; } catch { return false; } })();
