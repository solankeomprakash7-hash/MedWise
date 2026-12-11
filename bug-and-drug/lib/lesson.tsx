/* Compiles a lesson .mdx file with the MedWise lesson components. Server-side only. */
import fs from 'node:fs';
import { compileMDX } from 'next-mdx-remote/rsc';
import { RevealCard, RevealGrid } from '@/components/lesson/RevealCard';
import { IndiaNote, WardNote } from '@/components/lesson/Callouts';
import { lessonFilePath, loadSources } from './content';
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
  const { content, frontmatter } = await compileMDX<Record<string, unknown>>({
    source: fs.readFileSync(file, 'utf8'),
    options: { parseFrontmatter: true },
    components: { RevealCard, RevealGrid, WardNote, IndiaNote, SourceLine },
  });
  return { content, meta: LessonFrontmatterSchema.parse(frontmatter) };
}
