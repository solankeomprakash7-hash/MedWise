import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { loadModules } from '@/lib/content';
import { lessonCard } from '@/lib/ogCards';

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = 'MedWise Bug & Drug';

export const generateStaticParams = () => loadModules().flatMap((m) => m.lessons.map((l) => ({ module: m.id, lesson: l.slug })));

export default async function Image({ params }: { params: Promise<{ module: string; lesson: string }> }) {
  const { module, lesson } = await params;
  return ogImage(lessonCard(module, lesson) ?? { kicker: 'Learn', title: 'Bug & Drug' });
}
