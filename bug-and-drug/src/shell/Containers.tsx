import { useNav, type TabId } from '../store/nav';
import { Segmented } from '../components/Segmented';
import { MissionsScreen } from '../missions/MissionsScreen';
import { ExamScreen } from '../exam/ExamScreen';
import { CardsScreen } from '../cards/CardsScreen';
import { MapScreen } from '../map/MapScreen';
import { TheatreScreen } from '../theatre/TheatreScreen';
import { TwoBodiesScreen } from '../twobodies/TwoBodies';

/** A top tab that holds several screens, switched by a segmented control. The choice lives in the nav store. */
function Container<T extends TabId>({ id, parent, fallback, options, screens }: {
  id: string; parent: TabId; fallback: T; options: [T, string][]; screens: Record<string, () => JSX.Element>;
}) {
  const tab = useNav((s) => s.tab);
  const go = useNav((s) => s.go);
  const cur = (tab === parent ? fallback : tab) as T;
  const Screen: () => JSX.Element = screens[cur] ?? screens[fallback];
  return (
    <div className="flex h-full flex-col">
      <div className="px-4 pb-2">
        <Segmented<T> id={id} value={cur} onChange={(v) => go(v)} options={options} />
      </div>
      <div className="relative min-h-0 flex-1">
        <div key={cur} className="absolute inset-0"><Screen /></div>
      </div>
    </div>
  );
}

export function PracticeScreen() {
  return <Container id="practice-sub" parent="practice" fallback="missions" options={[['missions', 'Cases'], ['exam', 'Exam prep']]}
    screens={{ missions: MissionsScreen, exam: ExamScreen }} />;
}

export function LibraryScreen() {
  return <Container id="library-sub" parent="library" fallback="twobodies" options={[['twobodies', 'Two bodies'], ['cards', 'Cards'], ['map', 'Map'], ['theatre', 'Mechanisms']]}
    screens={{ twobodies: TwoBodiesScreen, cards: CardsScreen, map: MapScreen, theatre: TheatreScreen }} />;
}
