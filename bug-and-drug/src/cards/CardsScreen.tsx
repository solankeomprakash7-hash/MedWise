import { LayoutGroup, motion } from 'framer-motion';
import { useState } from 'react';
import { drugs, organisms, districtById } from '../data';
import { groupVariants, itemVariants, stagger, spring } from '../design/motion';
import { useGame } from '../store/game';
import { useNav } from '../store/nav';
import { BugCharacter } from '../components/BugCharacter';
import { DrugToken } from '../components/AwareChip';
import { RulerBar } from '../components/RulerBar';
import { Segmented } from '../components/Segmented';
import { tapFeedback } from '../systems/feedback';
import { DrillEntry } from '../daily/Drill';

type Kind = 'bug' | 'drug';

export function CardsScreen() {
  const [kind, setKind] = useState<Kind>('bug');
  const bugs = useGame((s) => s.bugs);
  const seen = useGame((s) => s.drugsSeen);
  const openDetail = useNav((s) => s.openDetail);
  const have = kind === 'bug' ? Object.keys(bugs).length : Object.keys(seen).length;
  const total = kind === 'bug' ? organisms.length : drugs.length;

  return (
    <div className="no-scrollbar h-full overflow-y-auto pb-4">
      <motion.div variants={groupVariants(stagger.base)} initial="hidden" animate="show">
        <motion.header variants={itemVariants} className="px-5 pt-1">
          <div className="flex items-center justify-between">
            <p className="label text-teal-ink">Collection</p>
            <button type="button" onClick={() => useNav.getState().go('theatre')} className="label rounded-full bg-line px-2.5 py-1 text-[9.5px] text-teal-ink">Mechanism theatre ▸</button>
          </div>
          <h1 className="text-[26px] text-ink">Every bug. Every drug.</h1>
        </motion.header>
        <motion.div variants={itemVariants} className="flex items-center justify-between gap-3 px-5 pt-2">
          <Segmented<Kind> id="cards-kind" value={kind} onChange={setKind} options={[['bug', 'Bugs'], ['drug', 'Drugs']]} />
          <span className="font-mono text-[12px] text-ink-soft tnum">{have}/{total}</span>
        </motion.div>
        <motion.div variants={itemVariants} className="px-5 pt-2">
          <RulerBar value={have / total} label="Collected" />
        </motion.div>
        <motion.div variants={itemVariants} className="px-3 pt-3">
          <DrillEntry />
        </motion.div>
      </motion.div>

      <LayoutGroup>
        <motion.div
          key={kind}
          className="grid grid-cols-3 gap-2.5 px-3 pt-3"
          variants={groupVariants(stagger.tight, 0.1)}
          initial="hidden"
          animate="show"
        >
          {kind === 'bug'
            ? organisms.map((o) => {
                const owned = !!bugs[o.id];
                return (
                  <GridCard key={o.id} id={`card-bug-${o.id}`} owned={owned} accent={districtById[o.district].hue} onOpen={() => openDetail({ kind: 'bug', id: o.id })} label={owned ? o.name : 'Locked organism'}>
                    <span className="label text-[8.5px]" style={{ color: districtById[o.district].hue }}>{districtById[o.district].short}</span>
                    <span className={`grid flex-1 place-items-center ${owned ? '' : 'opacity-25'}`}><BugCharacter look={o} size={54} mood={owned ? 'idle' : 'ghost'} /></span>
                    <span className="truncate text-[12px] font-medium text-ink">{owned ? o.short : '???'}</span>
                  </GridCard>
                );
              })
            : drugs.map((d) => {
                const owned = !!seen[d.id];
                return (
                  <GridCard key={d.id} id={`card-drug-${d.id}`} owned={owned} accent="#e2a946" onOpen={() => openDetail({ kind: 'drug', id: d.id })} label={owned ? d.name : 'Locked antibiotic'}>
                    <span className="label text-[8.5px] text-ink-soft">{owned ? d.cls.split(' ')[0] : 'Locked'}</span>
                    <span className={`grid flex-1 place-items-center ${owned ? '' : 'opacity-25 grayscale'}`}><DrugToken abbr={owned ? d.abbr : '?'} group={d.aware} size={48} /></span>
                    <span className="truncate text-[12px] font-medium text-ink">{owned ? d.name : '???'}</span>
                  </GridCard>
                );
              })}
        </motion.div>
      </LayoutGroup>
    </div>
  );
}

function GridCard({ id, owned, children, onOpen, label, accent }: { id: string; owned: boolean; children: React.ReactNode; onOpen: () => void; label: string; accent: string }) {
  return (
    <motion.div variants={itemVariants}>
      <motion.button
        type="button"
        layoutId={id}
        aria-label={label}
        onPointerDown={tapFeedback}
        onClick={onOpen}
        whileTap={{ scale: 0.96 }}
        transition={spring.default}
        className="glass flex w-full flex-col items-stretch rounded-[18px] p-2 text-left"
        style={{ aspectRatio: '3 / 4', boxShadow: owned ? `var(--shadow), inset 0 0 0 1px ${accent}55` : undefined }}
      >
        {children}
      </motion.button>
    </motion.div>
  );
}
