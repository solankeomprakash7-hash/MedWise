/* Bug & Drug lives at /bug-and-drug on the main MedWise site, like /ecg.
   Links and page changes get this prefix automatically; plain fetch() calls and a few URLs need it added. */
export const BASE_PATH = '/bug-and-drug';
/** A path inside Bug & Drug, e.g. withBase('/api/state') → '/bug-and-drug/api/state'. */
export const withBase = (p: string) => `${BASE_PATH}${p}`;
