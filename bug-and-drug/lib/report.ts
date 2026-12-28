/** Where "Report an error" goes: an email with the page named, or the contact page when no address is set in hosting. */
export const reportHref = (email: string, what: string) =>
  email ? `mailto:${email}?subject=${encodeURIComponent(`Bug & Drug: error on ${what}`)}` : '';
