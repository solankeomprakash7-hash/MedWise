import { business } from '@/lib/business';
import { FREE_BEDSIDE, FREE_SEARCHES_PER_DAY, FREE_WARD_SYNDROMES } from '@/lib/access';
import { loadDrugs, loadOrganisms, loadSettings } from '@/lib/content';

export type Faq = { q: string; a: string; link?: [string, string] };
export type FaqGroup = { title: string; items: Faq[] };

/** The questions people ask, shown on the home page and in the guide. Numbers and prices come from the same place the app uses. */
export function faqs(): FaqGroup[] {
  const { offer, showPricing } = loadSettings();
  const b = business();
  const drugs = loadDrugs().length, bugs = loadOrganisms().length;
  return [
    {
      title: 'About the app',
      items: [
        { q: 'What is MedWise Bug & Drug?', a: `An antibiotic learning app and quick reference made for India. It has a coverage chart of ${drugs} antibiotics against ${bugs} bugs, a page for every drug and bug, Ward mode with what the guidelines recommend, and short lessons and patient cases.` },
        { q: 'Who is it for?', a: 'MBBS students, interns, residents and practising doctors. It is not made for patients to treat themselves.' },
        { q: 'Who made it?', a: 'Dr Omprakash Solanke, MBBS, DNB Medicine resident and founder of MedWise.', link: ['About the author', '/about'] },
        { q: 'Where does the information come from?', a: 'Indian guidelines first: ICMR AMRTG 2025, the NCDC–ICMR national guideline and IAP for children. Then WHO, US FDA drug labels and standard references. Ratings and doses show their source beside them.', link: ['Sources and corrections', '/editorial'] },
        { q: 'Can I use it to decide treatment for a patient?', a: 'Use it to learn and to look up what guidelines say. It is for education only and is not a prescription. Follow your local antibiogram, hospital policy and treating consultant. The treating clinician’s judgement is final.' },
      ],
    },
    {
      title: 'Using it',
      items: [
        { q: 'What is the difference between Look up and Ward?', a: 'Look up starts from a drug or a bug: coverage, doses, comparisons, interactions and TB. Ward starts from the patient’s problem: pick an infection, an operation or a child’s condition and see what the guideline recommends.' },
        { q: 'Does it cover surgery and children?', a: 'Yes. In Ward, the Surgery tab has antibiotics before operations, and the Paediatrics tab works out doses per kg for the weight you type.' },
        { q: 'Do I need to sign in?', a: 'No. The free parts open straight away. Sign in to keep your progress on every device, or to use Pro.' },
        { q: 'Can I install it on my phone?', a: 'Yes. Tap Install at the top and it opens from your home screen like an app. Pages you have already opened stay readable without internet.', link: ['How to install', '/guide#install'] },
        { q: 'Google sign-in is not working. What should I do?', a: 'If you opened the link inside Instagram or Facebook, open it in Chrome or Safari instead: Google does not allow sign-in inside those apps. You can also sign in with your email and a password.' },
        { q: 'I found a mistake. How do I report it?', a: 'Tap “Report an error” on the page, or write to us with the page and what your source says. We check every report and correct mistakes.', link: ['Contact us', '/contact'] },
      ],
    },
    ...(showPricing ? [<FaqGroup>{
      title: 'Free and Pro',
      items: [
        { q: 'What is free?', a: `The chart’s Pick a bug, a summary of every drug and bug, ${FREE_WARD_SYNDROMES.length} common infections and ${FREE_BEDSIDE.length} common drug cards in Ward, ${FREE_SEARCHES_PER_DAY} searches a day in Surgery and Paediatrics, and the free lessons.` },
        { q: 'What does Pro add?', a: 'Everything: every infection and drug card in Ward, the full coverage chart, full drug and bug pages, unlimited searches, and every lesson, case and question.', link: ['Compare Free and Pro', '/pricing'] },
        { q: 'How much is Pro, and does it renew by itself?', a: `₹${offer.introPrice} ${offer.introBilling} at the introductory price, then ₹${offer.regularPrice} ${offer.regularBilling}. It is one payment by UPI, card or netbanking, and it never renews by itself.` },
        { q: 'Can I get a refund?', a: `Yes, in full, if you write to us within ${b.refundDays} days of your first payment.`, link: ['Refund policy', '/refunds'] },
        { q: 'I paid but still see Unlock. What do I do?', a: 'Sign in with the same email or Google account you paid with. On an iPhone, the app on your home screen needs its own sign-in, separate from Safari. If it still shows Unlock, write to us and we will fix it.', link: ['Contact us', '/contact'] },
      ],
    }] : []),
  ];
}
