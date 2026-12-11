import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { loadModules } from '@/lib/content';
import { moduleCard } from '@/lib/ogCards';

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = 'MedWise Bug & Drug';

export const generateStaticParams = () => loadModules().map((m) => ({ module: m.id }));

export default async function Image({ params }: { params: Promise<{ module: string }> }) {
  const { module } = await params;
  return ogImage(moduleCard(module) ?? { kicker: 'Learn', title: 'Bug & Drug' });
}
