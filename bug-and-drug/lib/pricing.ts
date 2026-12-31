/* The price shown and charged. Amounts come from content/settings.json, never from the browser. */
import type { Settings } from './schema';

export type Price = { rupees: number; founding: boolean; left: number; billing: string; name: string };

/** The plan is called Pro everywhere people can see; `founding` is only the internal key for the introductory price in payment records.
    Introductory price while fewer than `introLimit` are sold; the regular annual price after that. */
export function priceNow(offer: Settings['offer'], foundingSold: number): Price {
  const left = Math.max(offer.introLimit - foundingSold, 0);
  return left > 0
    ? { rupees: offer.introPrice, founding: true, left, billing: offer.introBilling, name: `${offer.name} plan` }
    : { rupees: offer.regularPrice, founding: false, left: 0, billing: offer.regularBilling, name: 'Pro plan' };
}
