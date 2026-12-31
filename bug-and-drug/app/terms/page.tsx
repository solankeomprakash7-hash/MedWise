import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactBlock, LegalPage } from '@/components/LegalPage';
import { business } from '@/lib/business';
import { loadSettings } from '@/lib/content';

export const metadata: Metadata = { title: 'Terms and conditions', description: 'The terms for using MedWise Bug & Drug: education only, your account, plans, payment and copyright.' };

export default function TermsPage() {
  const b = business();
  const s = loadSettings();
  return (
    <LegalPage title="Terms and conditions">
      <p>These terms apply when you use {b.brand} (“the service”), run by {b.legalName || 'MedWise'}. By using the service you accept them.</p>

      <h2>1. Education only, not medical advice</h2>
      <p>The service teaches antibiotic principles to medical students and doctors. It is not a clinical decision tool and does not replace your local antibiogram, hospital policy or treating consultant. Doses and ratings are summaries from published guidance and can be wrong or out of date. Always check before prescribing.</p>

      <h2>2. Your account</h2>
      <ul>
        <li>An account is for one person. Do not share your sign-in or let others use your plan.</li>
        <li>You are responsible for keeping your email account secure.</li>
        <li>We may suspend an account that breaks these terms, for example by sharing or copying paid content.</li>
      </ul>

      <h2>3. Plans and payment</h2>
      <ul>
        <li>The Free plan is free. Paid plans unlock all lessons, cases, questions and flashcards for one year from the date of payment.</li>
        <li>Prices are in Indian rupees and are shown on the <Link href="/pricing">pricing page</Link> before you pay. The introductory {s.offer.name} price applies to the first {s.offer.introLimit} members only.</li>
        <li>Payments are processed by Razorpay. Plans do not renew automatically; you will never be charged without paying again yourself.</li>
        <li>Refunds follow our <Link href="/refunds">refund policy</Link>.</li>
      </ul>

      <h2>4. Content and copyright</h2>
      <p>All lessons, questions, cases, the Spectrum Matrix and the design are the property of MedWise. You may use them for your own study, and share the share-cards the service makes for you. You may not copy, scrape, resell or republish the content, or use it to train software, without written permission.</p>

      <h2>5. Acceptable use</h2>
      <p>Do not attempt to break, overload or bypass the service’s security or payment, or access other learners’ data.</p>

      <h2>6. Availability and changes</h2>
      <p>We aim to keep the service available and correct, but we do not promise it will be uninterrupted or error-free. We may update content and features; the paid features you bought will stay available for your plan’s term.</p>

      <h2>7. Limitation of liability</h2>
      <p>To the extent the law allows, MedWise is not liable for any decision made using the service, or for indirect losses. Our total liability to you is limited to the amount you paid in the last twelve months.</p>

      <h2>8. Law and disputes</h2>
      <p>These terms are governed by the laws of India. Disputes will be heard by the courts at the place of our registered address. Please write to us first; most problems can be solved quickly.</p>

      <h2>Contact</h2>
      <ContactBlock />
    </LegalPage>
  );
}
