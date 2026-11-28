import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import ComingSoon from './ComingSoon.tsx';
import './index.css';

// /app: the antibiotic tool. Until launch, visitors see ComingSoon; the tool stays in App.tsx.
// Preview it on a device with /app#preview (/app#preview-off hides it again).
let preview = false;
try {
  if (location.hash === '#preview') { localStorage.setItem('medwise-app-preview', '1'); history.replaceState(null, '', location.pathname); }
  if (location.hash === '#preview-off') { localStorage.removeItem('medwise-app-preview'); history.replaceState(null, '', location.pathname); }
  preview = localStorage.getItem('medwise-app-preview') === '1';
} catch { /* storage blocked: show the coming-soon page */ }
// Typing #preview or #preview-off on an open page also applies it.
addEventListener('hashchange', () => { if (location.hash === '#preview' || location.hash === '#preview-off') location.reload(); });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {preview ? <App /> : <ComingSoon />}
  </StrictMode>,
);
