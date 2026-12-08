import './store/antibiogram';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { BottomNav, type TabMeta } from './components/BottomNav';
import { TopBar } from './components/TopBar';
import { SettingsSheet } from './components/SettingsSheet';
import { ReviewMode } from './components/ReviewMode';
import { Aurora } from './components/Aurora';
import { MapScreen } from './map/MapScreen';
import { CardsScreen } from './cards/CardsScreen';
import { MissionsScreen } from './missions/MissionsScreen';
import { HospitalScreen } from './hospital/HospitalScreen';
import { TheatreScreen } from './theatre/TheatreScreen';
import { PetriLaunch } from './launch/PetriLaunch';
import { CardDetail } from './cards/CardDetail';
import { UnlockDrop } from './cards/UnlockDrop';
import { ease, duration } from './design/motion';
import { useLowPower, useReducedMotion } from './systems/motionPrefs';
import { runAutoPowerCheck } from './systems/perf';
import { IntroContext } from './systems/introContext';
import { useApplyTheme } from './systems/theme';
import { useNav, type TabId } from './store/nav';
import { useHospital, hospitalIndex } from './store/hospital';
import { useDaily, dayKey } from './store/daily';
import { useProfile, trackOf, type Track } from './store/profile';
import { PathScreen } from './path/PathScreen';
import { ExamScreen } from './exam/ExamScreen';
import { DecideScreen } from './decide/DecideScreen';
import { Onboarding } from './onboarding/Onboarding';
import { GlossSheet } from './components/Gloss';

const LABELS: Record<TabId, string> = { decide: 'Decide', path: 'Path', map: 'Map', cards: 'Cards', exam: 'Exam', missions: 'Missions', hospital: 'Hospital', theatre: 'Theatre' };
/** Students learn by chapters and exams; interns and residents get cases, the hospital and the ward round. */
const ORDER: Record<Track, TabId[]> = {
  student: ['path', 'decide', 'map', 'exam', 'cards'],
  clinician: ['decide', 'missions', 'hospital', 'map', 'cards'],
};
const LAUNCH_KEY = 'medwise-bd:launched';

const screens: Record<TabId, () => JSX.Element> = {
  decide: DecideScreen,
  path: PathScreen,
  exam: ExamScreen,
  map: MapScreen,
  cards: CardsScreen,
  missions: MissionsScreen,
  hospital: HospitalScreen,
  theatre: TheatreScreen,
};

export default function App() {
  useApplyTheme();
  const reduced = useReducedMotion();
  const low = useLowPower();
  const { tab, dir, go } = useNav();
  const [launching, setLaunching] = useState(() => { try { return !sessionStorage.getItem(LAUNCH_KEY); } catch { return true; } });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const role = useProfile((s) => s.role);
  const track = trackOf(role);
  const setOrder = useNav((s) => s.setOrder);
  useEffect(() => { setOrder(ORDER[track]); }, [track, setOrder]);
  const tabs: TabMeta[] = ORDER[track].map((id) => ({ id, label: LABELS[id] }));

  useEffect(() => { document.documentElement.classList.toggle('reduce-motion', reduced); }, [reduced]);
  useEffect(() => { document.documentElement.classList.toggle('low-power', low); }, [low]);
  useEffect(() => {
    if (launching) return;
    const id = window.setTimeout(runAutoPowerCheck, 400);
    return () => window.clearTimeout(id);
  }, [launching]);

  const hot = useHospital((s) => hospitalIndex(s.prev) > 0.33);
  const reportDue = useHospital((s) => s.reportDue);
  const dailyLeft = useDaily((s) => !s.done[dayKey()]);
  const slide = reduced ? 0 : 28;
  const Screen = screens[tab];

  return (
    <MotionConfig reducedMotion={reduced ? 'always' : 'never'}>
      <IntroContext.Provider value={launching}>
        <Aurora mood={tab === 'hospital' && hot ? 'hospitalHot' : tab} />
        <div className="relative z-10 flex h-full flex-col overflow-hidden">
          <TopBar onSettings={() => setSettingsOpen(true)} />
          <main className="relative min-h-0 flex-1">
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
                <Screen />
              </motion.div>
            </AnimatePresence>
          </main>
          <BottomNav tabs={tabs} active={tab} onChange={go} badges={{ hospital: reportDue ? 1 : 0, missions: dailyLeft && track === 'clinician' ? 1 : 0, path: dailyLeft && track === 'student' ? 1 : 0 }} />
        </div>

        <SettingsSheet open={settingsOpen} onClose={() => setSettingsOpen(false)} onOpenReview={() => { setSettingsOpen(false); setReviewOpen(true); }} />
        <CardDetail />
        <UnlockDrop />
        <ReviewMode open={reviewOpen} onClose={() => setReviewOpen(false)} />
        <GlossSheet />
        <AnimatePresence>
          {!launching && !role && <Onboarding onDone={(start) => go(start)} />}
        </AnimatePresence>

        {launching && (
          <PetriLaunch onDone={() => { try { sessionStorage.setItem(LAUNCH_KEY, '1'); } catch { /* storage blocked */ } setLaunching(false); }} />
        )}
      </IntroContext.Provider>
    </MotionConfig>
  );
}
