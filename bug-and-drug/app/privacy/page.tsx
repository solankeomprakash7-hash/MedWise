import type { Metadata } from 'next';
import { ContactBlock, LegalPage } from '@/components/LegalPage';
import { business } from '@/lib/business';

export const metadata: Metadata = { title: 'Privacy policy', description: 'What MedWise Bug & Drug stores about you, why, and how to have it deleted.' };

export default function PrivacyPage() {
  const b = business();
  return (
    <LegalPage title="Privacy policy">
      <p>This policy explains what {b.brand} collects, why, and the choices you have. It follows India’s Digital Personal Data Protection Act, 2023 and the Information Technology Act, 2000. We collect only what the service needs, and we never sell your data.</p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account:</strong> your email address, and your name and photo if you sign in with Google. One MedWise account is shared with the MedWise ECG course.</li>
        <li><strong>Learning progress:</strong> lessons completed, quiz scores, flashcard schedule, Daily Challenge streak and case results, so you can continue on any device.</li>
        <li><strong>Payments:</strong> the plan you bought, the amount, the date and Razorpay’s order and payment numbers. Your card, UPI or bank details go directly to Razorpay; we never see or store them.</li>
        <li><strong>How you found us:</strong> the campaign tags or referring site of your first visit (for example “Instagram”), saved with your account and payments.</li>
        <li><strong>Anonymous usage counts:</strong> the number of visits from each source, lessons marked complete, and how often each quiz question is answered right or wrong. These counts carry no name, email or device identifier.</li>
        <li><strong>Waitlist:</strong> your email, and the name and stage you choose to give, so we can tell you when Bug &amp; Drug opens.</li>
        <li><strong>College edition enquiries:</strong> the email and college name you give us in that form.</li>
      </ul>

      <h2>Why we use it</h2>
      <ul>
        <li>To run your account, save your progress and unlock what you paid for.</li>
        <li>To process payments, issue refunds and meet tax and accounting law.</li>
        <li>To improve the lessons (for example, rewriting questions most people get wrong) and to learn which posts bring learners.</li>
        <li>To answer your messages and, for College edition enquiries, to contact you about it. Waitlist members get one email when Bug &amp; Drug opens. We send no other marketing email unless you ask for it.</li>
      </ul>

      <h2>Cookies and storage on your device</h2>
      <p>We use two cookies: a secure sign-in cookie that keeps you signed in for 14 days, and a small flag that tells the page you are signed in. Your progress is also kept in your browser’s local storage so the site works without an account. We use no advertising or third-party tracking cookies.</p>

      <h2>Who processes it for us</h2>
      <ul>
        <li><strong>Google Firebase</strong> (Google Cloud): sign-in and the database.</li>
        <li><strong>Razorpay</strong>: payments.</li>
        <li><strong>Our hosting provider</strong>: serving the website.</li>
      </ul>
      <p>These providers may store data on servers outside India, under their own security and privacy commitments. We share data with no one else, except where the law requires it.</p>

      <h2>How long we keep it</h2>
      <p>Account and progress data are kept while your account is open. Payment records are kept for eight years, as Indian tax law requires. When you ask us to delete your account, your account and progress data are erased within 30 days.</p>

      <h2>Your rights</h2>
      <p>You can ask to see, correct or erase your personal data, withdraw consent, or name someone to act for you. Write to us (details below) from the email on your account, and we will act within 30 days. If you are not satisfied with our answer, you may complain to the Data Protection Board of India.</p>

      <h2>Children</h2>
      <p>Bug &amp; Drug is meant for medical students and doctors aged 18 and over. We do not knowingly collect data from children.</p>

      <h2>Contact and grievance officer</h2>
      <ContactBlock />

      <h2>Changes</h2>
      <p>If we change this policy, we will update the date above, and tell signed-in learners about important changes.</p>
    </LegalPage>
  );
}
