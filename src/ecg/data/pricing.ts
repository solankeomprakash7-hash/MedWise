// One paid plan: Full access, one payment for 12 months, everything unlocked. Read by the Plans page and by the
// order function on the server (netlify/functions/ecg-order.ts), so the price shown is always the price charged.
// Change the numbers here only; both sides pick them up on the next deploy.
export const PLAN = {
  name: 'Full access',
  months: 12,
  rupees: 499,
  /** Launch price, until the end of this date in India (IST). After it, the full price applies automatically. */
  launch: { rupees: 299, until: '2027-01-31' },
} as const;

export function priceNow(now = new Date()) {
  const ends = new Date(`${PLAN.launch.until}T23:59:59+05:30`);
  const launch = now <= ends;
  return { rupees: launch ? PLAN.launch.rupees : PLAN.rupees, full: PLAN.rupees, launch, ends };
}
