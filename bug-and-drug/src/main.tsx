import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/chivo/wght.css';
import '@fontsource/chivo-mono/latin-400.css';
import '@fontsource/chivo-mono/latin-500.css';
import './styles/index.css';
import App from './App';
import { registerSW } from 'virtual:pwa-register';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

// Offline support: the service worker updates itself in the background.
if (import.meta.env.PROD && import.meta.env.MODE !== 'single') registerSW({ immediate: true });
