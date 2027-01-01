/* Firebase Admin, shared with the MedWise ECG course (same project, so one account works in both).
   Needs FIREBASE_SERVICE_ACCOUNT (the service-account JSON on one line) in the hosting environment. */
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { initializeFirestore } from 'firebase-admin/firestore';
import config from '@/firebase-config.json';

export const adminConfigured = () => !!process.env.FIREBASE_SERVICE_ACCOUNT?.trim();

export function admin() {
  if (!getApps().length) initializeApp({ credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT!)) });
  // preferRest: plain HTTPS calls instead of loading gRPC, which made the first request after a quiet spell slow.
  return { auth: getAuth(), db: initializeFirestore(getApps()[0], { preferRest: true }, config.firestoreDatabaseId) };
}

// Keys as pasted into the hosting settings, without stray spaces or quotes (a common copy-paste slip).
const clean = (v?: string) => (v ?? '').trim().replace(/^['"]|['"]$/g, '').trim();
export const rzp = () => ({ keyId: clean(process.env.RAZORPAY_KEY_ID), secret: clean(process.env.RAZORPAY_KEY_SECRET), webhookSecret: clean(process.env.RAZORPAY_WEBHOOK_SECRET) });
/** Names (never values) of missing payment settings. Empty when payments can run. */
export const missingPaymentSettings = () => {
  const k = rzp();
  return [!k.keyId && 'RAZORPAY_KEY_ID', !k.secret && 'RAZORPAY_KEY_SECRET', !adminConfigured() && 'FIREBASE_SERVICE_ACCOUNT'].filter(Boolean) as string[];
};

export const json = (body: unknown, status = 200) => Response.json(body, { status });
