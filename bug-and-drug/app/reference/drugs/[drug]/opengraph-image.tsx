import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { loadAllDrugs } from '@/lib/content';
import { drugCard } from '@/lib/ogCards';

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = 'MedWise Bug & Drug';

export const generateStaticParams = () => loadAllDrugs().map((d) => ({ drug: d.id }));

export default async function Image({ params }: { params: Promise<{ drug: string }> }) {
  const { drug } = await params;
  return ogImage(drugCard(drug) ?? { kicker: 'Reference', title: 'Bug & Drug' });
}
