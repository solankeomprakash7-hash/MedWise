'use client';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Download, Share, SquarePlus, X } from 'lucide-react';
import { withBase } from '@/lib/base';
import { cx } from '../ui';

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: PromptEvent | null = null;
const listeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as PromptEvent; listeners.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((f) => f()); });
  // Register the service worker once, quietly. Skipped where the browser has none (or in a preview copy).
  if ('serviceWorker' in navigator && location.pathname.startsWith('/bug-and-drug')) {
    window.addEventListener('load', () => navigator.serviceWorker.register(withBase('/sw.js'), { scope: withBase('/') }).catch(() => {}));
  }
}

type Mode = 'prompt' | 'ios' | 'manual' | 'installed';

function detect(): Mode {
  if (typeof window === 'undefined') return 'manual';
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone;
  if (standalone) return 'installed';
  if (deferred) return 'prompt';
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (ua.includes('Macintosh') && navigator.maxTouchPoints > 1)) return 'ios';
  return 'manual';
}

/** "Install app": the browser's own install prompt where it exists, step-by-step help where it doesn't (iPhone). */
export function InstallButton({ variant = 'header', className }: { variant?: 'header' | 'hero' | 'block' | 'silent'; className?: string }) {
  const [mode, setMode] = useState<Mode>('manual');
  const [ready, setReady] = useState(false);
  const [help, setHelp] = useState(false);
  const onClickRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    const update = () => setMode(detect());
    update(); setReady(true);
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, []);

  // The phone menu's 'Install the app' item sends this event; the silent copy answers it.
  useEffect(() => {
    if (variant !== 'silent') return;
    const run = () => { void onClickRef.current?.(); };
    window.addEventListener('bd:install', run);
    return () => window.removeEventListener('bd:install', run);
  }, [variant]);

  if (!ready) return null;
  if (variant === 'silent') {
    onClickRef.current = async () => {
      if (mode === 'prompt' && deferred) { await deferred.prompt(); await deferred.userChoice.catch(() => null); deferred = null; setMode(detect()); }
      else if (mode !== 'installed') setHelp(true);
    };
    return help ? createPortal(<InstallHelp ios={mode === 'ios'} onClose={() => setHelp(false)} />, document.body) : null;
  }
  if (mode === 'installed') {
    return variant === 'block' ? <p className={cx('font-mono text-[0.8125rem] text-muted', className)}>You are using the installed app.</p> : null;
  }

  const onClick = async () => {
    if (mode === 'prompt' && deferred) {
      await deferred.prompt();
      await deferred.userChoice.catch(() => null);
      deferred = null; setMode(detect());
    } else setHelp(true);
  };

  return (
    <>
      {variant === 'header' ? (
        <button type="button" onClick={onClick} className={cx('inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[8px] sm:px-2.5 text-[0.875rem] font-medium text-bench-muted transition-colors hover:text-bench-ink', className)}>
          <Download className="size-[18px]" strokeWidth={1.8} aria-hidden />
          <span className="max-sm:sr-only lg:max-xl:sr-only">Install app</span>
        </button>
      ) : variant === 'hero' ? (
        <button type="button" onClick={onClick} aria-label="Install app" className={cx('inline-flex min-h-11 items-center gap-1.5 rounded-full border border-agar bg-bench px-3 text-[0.875rem] font-semibold text-agar', className)}>
          <Download className="size-4" aria-hidden /><span>Install<span className="max-[385px]:hidden"> app</span></span>
        </button>
      ) : (
        <button type="button" onClick={onClick} className={cx('inline-flex min-h-12 items-center justify-center gap-2 rounded-[8px] bg-marker px-5 font-semibold text-white transition-colors hover:bg-marker/90', className)}>
          <Download className="size-5" aria-hidden /> Install the MedWise app
        </button>
      )}
      {help && createPortal(<InstallHelp ios={mode === 'ios'} onClose={() => setHelp(false)} />, document.body)}
    </>
  );
}

function InstallHelp({ ios, onClose }: { ios: boolean; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div role="dialog" aria-modal="true" aria-labelledby="install-title" className="fixed inset-0 z-[70] flex items-end justify-center bg-black/55 p-3 sm:items-center" onClick={onClose}>
      <div className="max-h-[calc(100dvh-1.5rem)] w-full max-w-md overflow-y-auto rounded-[10px] bg-cream p-6 text-ink shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between gap-4">
          <h2 id="install-title" className="text-2xl">Put MedWise on your home screen</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 -mt-1 inline-flex size-11 items-center justify-center text-muted hover:text-ink"><X className="size-5" /></button>
        </div>
        <p className="mt-2 text-ink-soft">It opens full screen like an app, and the pages you have read stay available when the ward Wi-Fi drops.</p>
        {ios ? (
          <ol className="mt-5 grid gap-4">
            <Step n={1}>Open this page in <strong>Safari</strong>.</Step>
            <Step n={2}>Tap the <strong>Share</strong> button <Share className="inline size-4 align-[-2px]" aria-label="Share icon" /> at the bottom of the screen.</Step>
            <Step n={3}>Scroll down and tap <strong>Add to Home Screen</strong> <SquarePlus className="inline size-4 align-[-2px]" aria-label="Add icon" />, then <strong>Add</strong>.</Step>
          </ol>
        ) : (
          <ol className="mt-5 grid gap-4">
            <Step n={1}>Open this page in <strong>Chrome</strong> (Android or computer) or <strong>Edge</strong>.</Step>
            <Step n={2}>Tap the <strong>⋮ menu</strong> at the top right.</Step>
            <Step n={3}>Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>, then <strong>Install</strong>.</Step>
          </ol>
        )}
        <button type="button" onClick={onClose} className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-[8px] bg-ink font-semibold text-cream">Got it</button>
      </div>
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-agar font-mono text-[0.8125rem] font-semibold text-ink">{n}</span>
      <span className="pt-0.5 leading-snug">{children}</span>
    </li>
  );
}
