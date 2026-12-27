import Link from 'next/link';
import type { Metadata } from 'next';
import { ContactBlock, LegalPage } from '@/components/LegalPage';
import { business } from '@/lib/business';

export const metadata: Metadata = { title: 'Contact us', description: 'Write to MedWise about your account, a payment, a lesson, or a medical fact you think is wrong.' };

export default function ContactPage() {
  const b = business();
  return (
    <LegalPage kicker="Help" title="Contact us">
      <p>Questions about your account, a payment, a lesson, or a fact you think we got wrong: write to us and we will reply within two working days (Monday to Saturday, India time).</p>
      <ContactBlock />
      {b.whatsapp && <p>You can also join the <a href={b.whatsapp} rel="noopener">MedWise WhatsApp community</a>.</p>}
      <h2>Reporting a medical error</h2>
      <p>If a coverage rating, dose or statement looks wrong, tell us the page and what your source says. We check it against the source and correct the page if it is wrong. See our <Link href="/editorial">sources and correction policy</Link>.</p>
      <h2>Clinical questions</h2>
      <p>We cannot advise on individual patients. For a patient in front of you, follow your local antibiogram, hospital policy and treating consultant.</p>
    </LegalPage>
  );
}
