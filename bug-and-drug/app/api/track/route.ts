/* Anonymous counters for the admin page. Always answers quickly; ignores anything it does not recognise. */
import { adminConfigured } from '@/lib/server/firebaseAdmin';
import { parseEvent, recordEvent } from '@/lib/server/analytics';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  if (!adminConfigured()) return new Response(null, { status: 204 });
  const text = await req.text().catch(() => '');
  if (text.length > 600) return new Response(null, { status: 413 });
  let ev;
  try { ev = parseEvent(JSON.parse(text)); } catch { ev = null; }
  if (!ev) return new Response(null, { status: 204 });
  try { await recordEvent(ev); } catch { /* counting must never fail a page */ }
  return new Response(null, { status: 204 });
}
