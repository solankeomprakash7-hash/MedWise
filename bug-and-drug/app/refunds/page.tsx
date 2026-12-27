import type { Metadata } from 'next';
import { ContactBlock, LegalPage } from '@/components/LegalPage';
import { business } from '@/lib/business';

export const metadata: Metadata = { title: 'Cancellation and refund policy', description: 'How to cancel a MedWise Bug & Drug plan and when you can get a refund.' };

export default function RefundsPage() {
  const b = business();
  return (
    <LegalPage title="Cancellation and refund policy">
      <h2>Try first, then pay</h2>
      <p>Pick a bug on the Spectrum Matrix, every drug and organism page, two lessons in every module, a complete case and the Daily Challenge are free, so you can judge Bug &amp; Drug before you pay.</p>

      <h2>{b.refundDays}-day refund</h2>
      <p>If you are not happy, write to us within {b.refundDays} days of your first payment for a plan, from the email on your account, and we will refund the full amount. No reasons needed. After a refund your account returns to the Free plan.</p>
      <ul>
        <li>Refunds go back to the original payment method through Razorpay. They are started within 2 working days and usually reach you in 5–7 working days, depending on your bank.</li>
        <li>A payment that was charged twice, or charged without unlocking the plan, is always refunded in full, whenever you tell us.</li>
        <li>After {b.refundDays} days, payments are not refundable, because the whole course is open to you from the moment you pay.</li>
      </ul>

      <h2>Cancellation</h2>
      <p>Plans last one year and do not renew automatically, so there is nothing to cancel: you will never be charged again unless you choose to pay again.</p>

      <h2>Contact</h2>
      <ContactBlock />
    </LegalPage>
  );
}
