/* Data for the drug-vs-drug screen, built at build time and fetched only on that screen. */
import { compareData } from '@/lib/compare';
export const dynamic = 'force-static';
export const GET = () => Response.json(compareData());
