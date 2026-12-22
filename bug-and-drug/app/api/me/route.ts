/* Tells the header whether this person has the full plan, so it can drop the Unlock button. */
import { getViewer } from '@/lib/server/viewer';
import { json } from '@/lib/server/firebaseAdmin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  const v = await getViewer();
  return json({ signedIn: !!v, pro: !!(v?.pro || v?.admin) }, 200);
}
