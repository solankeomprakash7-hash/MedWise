'use client';
/* Firebase in the browser: loaded only on the account pages, so the rest of the site stays light. */
import { getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import config from '@/firebase-config.json';

export function clientAuth() {
  const app = getApps()[0] ?? initializeApp(config);
  return getAuth(app);
}
