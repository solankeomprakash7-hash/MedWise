/* Business details for the contact and policy pages (Razorpay checks these before live payments).
   They are set in the hosting settings, not in the code: LEGAL_NAME, SUPPORT_EMAIL, SUPPORT_PHONE,
   BUSINESS_ADDRESS, and optionally WHATSAPP_URL and INSTAGRAM_URL. Empty ones are simply not shown. */
const env = (k: string) => (process.env[k] ?? '').trim();

export const business = () => ({
  brand: 'MedWise Bug & Drug',
  legalName: env('LEGAL_NAME'),
  email: env('SUPPORT_EMAIL'),
  phone: env('SUPPORT_PHONE'),
  address: env('BUSINESS_ADDRESS'),
  whatsapp: env('WHATSAPP_URL'),
  instagram: env('INSTAGRAM_URL'),
  jurisdiction: 'India',
  refundDays: 7,
  updated: '11 December 2026',
});

/** Names of the details Razorpay needs that are still empty. */
export const missingBusiness = () => {
  const b = business();
  return [!b.legalName && 'LEGAL_NAME', !b.email && 'SUPPORT_EMAIL', !b.phone && 'SUPPORT_PHONE', !b.address && 'BUSINESS_ADDRESS'].filter(Boolean) as string[];
};
