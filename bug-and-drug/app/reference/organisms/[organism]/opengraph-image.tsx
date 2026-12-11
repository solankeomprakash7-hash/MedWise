import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { loadOrganisms } from '@/lib/content';
import { organismCard } from '@/lib/ogCards';

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = 'MedWise Bug & Drug';

export const generateStaticParams = () => loadOrganisms().map((o) => ({ organism: o.id }));

export default async function Image({ params }: { params: Promise<{ organism: string }> }) {
  const { organism } = await params;
  return ogImage(organismCard(organism) ?? { kicker: 'Reference', title: 'Bug & Drug' });
}
