/* Compiles a lesson .mdx file with the MedWise lesson components. Server-side only. */
import fs from 'node:fs';
import { compileMDX } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { RevealCard, RevealGrid } from '@/components/lesson/RevealCard';
import { IndiaNote, WardNote } from '@/components/lesson/Callouts';
import { Sorter } from '@/components/lesson/Sorter';
import { BedsideChecklist } from '@/components/lesson/BedsideChecklist';
import { GramSteps } from '@/components/lesson/GramSteps';
import { MechanismDiagram } from '@/components/MechanismDiagram';
import { MiniMatrix } from '@/components/MiniMatrix';
import { Commit, Depth, Guided, OneRule, Step } from '@/components/lesson/Guided';
import { WriteOrderClient } from '@/components/lesson/WriteOrder';
import { getMatrixData, sourceShortNames } from './matrixData';
import { MECHANISMS } from './schema';
import { lessonFilePath, loadAllDrugs, loadOrders, loadOrganisms, loadSettings, loadSources } from './content';
import { LessonFrontmatterSchema } from './schema';

export async function compileLesson(moduleId: string, slug: string) {
  const file = lessonFilePath(moduleId, slug);
  if (!fs.existsSync(file)) return null;
  const sources = new Map(loadSources().map((s) => [s.id, s]));
  // In lesson files: <SourceLine ids="harrison-22, ncdc-icmr-2025" /> (ids from data/sources.json)
  const SourceLine = ({ ids = '' }: { ids?: string }) => (
    <p className="label mt-10 !text-[0.62rem] text-muted">
      Sources: {ids.split(',').map((i) => i.trim()).filter(Boolean).map((i) => sources.get(i)?.short ?? i).join(' · ')}
    </p>
  );
  // <MiniSpectrum drugs="amoxicillin, ceftriaxone" orgs="streptococcus-pneumoniae, mssa" />: a small live slice of the matrix
  const MiniSpectrum = ({ drugs = '', orgs = '' }: { drugs?: string; orgs?: string }) => {
    const list = (x: string) => x.split(',').map((i) => i.trim()).filter(Boolean);
    return (
      <div className="not-prose my-8">
        <p className="label mb-2 !text-[0.62rem] text-red">From the Spectrum Matrix · tap a cell</p>
        <MiniMatrix data={getMatrixData(list(drugs), list(orgs))} showDrafts={loadSettings().showDraftRatings} sources={sourceShortNames()} />
      </div>
    );
  };
  // <Mechanism target="cell_wall" />
  const Mechanism = ({ target }: { target: string }) => {
    if (!(MECHANISMS as readonly string[]).includes(target)) throw new Error(`Unknown mechanism "${target}" in ${moduleId}/${slug}`);
    return <div className="not-prose my-8"><MechanismDiagram mechanism={target as (typeof MECHANISMS)[number]} /></div>;
  };
  // <WriteOrder id="cap-ward" />: build a prescription, from data/orders/<id>.json
  const WriteOrder = ({ id }: { id: string }) => {
    const spec = loadOrders().find((o) => o.id === id);
    if (!spec) throw new Error(`Unknown order "${id}" in ${moduleId}/${slug}`);
    return <WriteOrderClient spec={spec} />;
  };
  const { content, frontmatter } = await compileMDX<Record<string, unknown>>({
    source: fs.readFileSync(file, 'utf8'),
    options: { parseFrontmatter: true, mdxOptions: { remarkPlugins: [remarkGfm] } },
    components: {
      // Tables scroll sideways on phones instead of widening the page.
      table: (props: React.ComponentProps<'table'>) => <div className="table-wrap"><table {...props} /></div>,
      RevealCard, RevealGrid, WardNote, IndiaNote, SourceLine, Sorter, BedsideChecklist, GramSteps, MiniSpectrum, Mechanism,
      Guided, Step, Depth, OneRule, Commit, WriteOrder },
  });
  return { content, meta: LessonFrontmatterSchema.parse(frontmatter) };
}

/** The drugs and organisms a lesson names most, as links to their pages. */
export function lessonLinks(moduleId: string, slug: string) {
  const text = fs.readFileSync(lessonFilePath(moduleId, slug), 'utf8').replace(/\*/g, '').toLowerCase();
  const count = (name: string) => {
    const n = name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return text.match(new RegExp(`(?<![\\w-])${n}(?![\\w-])`, 'g'))?.length ?? 0;
  };
  const top = (items: { href: string; label: string; n: number }[], max: number) => items.filter((x) => x.n > 0).sort((a, b) => b.n - a.n).slice(0, max).map(({ href, label }) => ({ href, label }));
  return [
    ...top(loadAllDrugs().map((d) => ({ href: `/reference/drugs/${d.id}`, label: d.name, n: count(d.name) })), 6),
    ...top(loadOrganisms().map((o) => ({ href: `/reference/organisms/${o.id}`, label: o.short, n: count(o.short) })), 4),
  ];
}
