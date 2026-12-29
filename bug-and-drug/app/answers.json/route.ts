/* Built once at build time; the search box fetches it the first time someone types. */
import { answerData } from '@/lib/answerData';
export const dynamic = 'force-static';
export const GET = () => Response.json(answerData());
