import { AnimatePresence, motion, useDragControls } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { ease, spring } from '../design/motion';
import { useReducedMotion } from '../systems/motionPrefs';
import { Pressable } from './Pressable';
import { CloseIcon } from './Icons';

interface Props {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  label: string;
  children: ReactNode;
  z?: number;
}

/** A frosted bottom sheet: springs up, drag the handle down (or tap outside) to close. */
export function Sheet({ open, onClose, title, label, children, z = 50 }: Props) {
  const reduced = useReducedMotion();
  const drag = useDragControls();
  const box = useRef<HTMLElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  // Keyboard: focus moves into the sheet, Tab stays inside, Escape closes, focus returns to the opener.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => box.current?.focus({ preventScroll: true }), 30);
    const onKey = (e: KeyboardEvent) => {
      const el = box.current;
      if (!el) return;
      const dialogs = document.querySelectorAll('[role="dialog"][aria-modal="true"]');
      if (dialogs[dialogs.length - 1] !== el) return; // only the top sheet reacts
      if (e.key === 'Escape') { e.preventDefault(); close.current(); return; }
      if (e.key !== 'Tab') return;
      const f = [...el.querySelectorAll<HTMLElement>('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((n) => !n.hasAttribute('disabled') && n.getClientRects().length);
      if (!f.length) { e.preventDefault(); return; }
      const first = f[0], last = f[f.length - 1], a = document.activeElement;
      if (e.shiftKey && (a === first || a === el)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (a === last || !el.contains(a))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); document.removeEventListener('keydown', onKey); if (opener && document.contains(opener)) opener.focus({ preventScroll: true }); };
  }, [open]);
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="scrim"
            className="fixed inset-0 bg-navy/30"
            style={{ zIndex: z - 1 }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: ease.exit } }}
            onClick={onClose}
          />
          <motion.section
            key="sheet"
            ref={box}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            className="glass-strong pb-safe no-scrollbar fixed inset-x-0 bottom-0 mx-auto max-h-[86vh] max-w-md overflow-y-auto rounded-t-[28px] text-ink outline-none"
            style={{ zIndex: z }}
            initial={reduced ? { opacity: 0 } : { y: '100%' }}
            animate={reduced ? { opacity: 1 } : { y: 0 }}
            exit={reduced ? { opacity: 0 } : { y: '100%', transition: { duration: 0.24, ease: ease.exit } }}
            transition={reduced ? { duration: 0.2 } : spring.sheet}
            drag={reduced ? false : 'y'}
            dragControls={drag}
            dragListener={false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0.05, bottom: 0.9 }}
            onDragEnd={(_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) onClose(); }}
          >
            <div className="sticky top-0 z-10 flex cursor-grab touch-none flex-col items-center rounded-t-[28px] bg-sky/85 pt-2.5 backdrop-blur-md" onPointerDown={(e) => drag.start(e)}>
              <span className="h-1 w-10 rounded-full bg-ink/20" />
              <div className="flex w-full items-center justify-between gap-3 px-5 pt-2 pb-1">
                <div className="min-w-0 flex-1">{title}</div>
                <Pressable onClick={onClose} aria-label="Close" className="-mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink-soft">
                  <CloseIcon width={20} height={20} />
                </Pressable>
              </div>
            </div>
            {children}
          </motion.section>
        </>
      )}
    </AnimatePresence>
  );
}
