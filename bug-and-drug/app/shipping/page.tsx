import type { Metadata } from 'next';
import { ContactBlock, LegalPage } from '@/components/LegalPage';

export const metadata: Metadata = { title: 'Delivery policy', description: 'MedWise Bug & Drug is a digital service: how and when access is given after payment.' };

export default function ShippingPage() {
  return (
    <LegalPage title="Delivery policy">
      <p>Bug &amp; Drug is an online course. Nothing is shipped by post.</p>
      <ul>
        <li>Your plan is delivered online, to the account you signed in with, as soon as Razorpay confirms the payment: usually within a minute.</li>
        <li>If your plan has not unlocked within 30 minutes of a successful payment, sign out and back in. If it is still locked, write to us with your Razorpay payment number and we will unlock it the same working day, or refund you in full.</li>
      </ul>
      <h2>Contact</h2>
      <ContactBlock />
    </LegalPage>
  );
}
