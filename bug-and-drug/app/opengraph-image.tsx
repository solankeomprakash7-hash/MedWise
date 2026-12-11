import { OG_SIZE, OG_TYPE, ogImage } from '@/lib/og';
import { homeCard } from '@/lib/ogCards';

export const size = OG_SIZE;
export const contentType = OG_TYPE;
export const alt = 'MedWise Bug & Drug';

export default function Image() {
  return ogImage(homeCard());
}
