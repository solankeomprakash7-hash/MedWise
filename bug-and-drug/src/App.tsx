import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import app from './data/app.json';
import { BottomNav } from './components/BottomNav';
import { TopBar } from './components/TopBar';
import { SettingsSheet } from './components/SettingsSheet';
import { ReviewMode } from './components/ReviewMode';
import { MapScreen } from './screens/MapScreen';
import { ComingScreen, type TabMeta } from './screens/ComingScreen';
import { PetriLaunch } from './launch/PetriLaunch';
import { ease, duration } from './design/motion';
import { useReducedMotion } from './systems/motionPrefs';
import { runAutoPowerCheck } from './systems/perf';
import { IntroContext } from './systems/introContext';

const tabs = app.tabs as TabMeta[];
const LAUNCH_KEY = 'medwise-bd:launched';

export default function App() {
  const reduced = useReducedMotion();
  const [tab, setTab] = useState('map');
  const [dir, setDir] = useState(1);
  const [launching, setLaunching] = useState(() => !sessionStorage.getItem(LAUNCH_KEY));
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  const meta = tabs.find((t) => t.id === tab)!;
  const light = meta.mode === 'light';

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', reduced);
  }, [reduced]);

  useEffect(() => {
    // Measure frame rate once the launch is out of the way, then decide on low-power mode.
    if (launching) return;
    const id = window.setTimeout(runAutoPowerCheck, 400);
    return () => window.clearTimeout(id);
  }, [launching]);

  useEffect(() => {
    const c = light ? '#F7F3EA' : '#0E0F12';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', c);
  }, [light]);

  const go = (id: string) => {
    if (id === tab) return;
    const from = tabs.findIndex((t) => t.id === tab);
    const to = tabs.findIndex((t) => t.id === id);
    setDir(to > from ? 1 : -1);
    setTab(id);
  };

  const slide = reduced ? 0 : 28;

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <IntroContext.Provider value={launching}>
        <div className="relative flex h-full flex-col overflow-hidden">
          {/* Mode backdrop: dark Lab, or light editorial for reading screens. Crossfades, opacity only. */}
          <div className="absolute inset-0 bg-lab" />
          <motion.div
            className="absolute inset-0 bg-cream"
            initial={false}
            animate={{ opacity: light ? 1 : 0 }}
            transition={{ duration: duration.base, ease: ease.enter }}
          />

          <TopBar light={light} onSettings={() => setSettingsOpen(true)} />

          <main className="relative z-10 min-h-0 flex-1">
            <AnimatePresence mode="popLayout" initial={false} custom={dir}>
              <motion.div
                key={tab}
                custom={dir}
                className="absolute inset-0 mx-auto max-w-md"
                variants={{
                  enter: (d: number) => ({ opacity: 0, x: d * slide }),
                  center: { opacity: 1, x: 0, transition: { duration: duration.base, ease: ease.enter } },
                  exit: (d: number) => ({ opacity: 0, x: -d * slide * 0.6, transition: { duration: duration.fast, ease: ease.exit } }),
                }}
                initial="enter"
                animate="center"
                exit="exit"
              >
                {tab === 'map' ? <MapScreen /> : <ComingScreen tab={meta} />}
              </motion.div>
            </AnimatePresence>
          </main>

          <BottomNav tabs={tabs} active={tab} light={light} onChange={go} />
        </div>

        <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} onOpenReview={() => { setSettingsOpen(false); setReviewOpen(true); }} />
        <ReviewMode open={reviewOpen} onClose={() => setReviewOpen(false)} />

        {launching && (
          <PetriLaunch
            onDone={() => {
              sessionStorage.setItem(LAUNCH_KEY, '1');
              setLaunching(false);
            }}
          />
        )}
      </IntroContext.Provider>
    </MotionConfig>
  );
}
