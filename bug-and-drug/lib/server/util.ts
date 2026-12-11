import { createHmac, timingSafeEqual } from 'node:crypto';

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'ref', 'landing', 'at'];
export function sanitizeUtm(raw: unknown): Record<string, string> | null {
  if (!raw || typeof raw !== 'object') return null;
  const out: Record<string, string> = {};
  for (const k of UTM_KEYS) { const v = (raw as Record<string, unknown>)[k]; if (typeof v === 'string' && v) out[k] = v.slice(0, 120); }
  return Object.keys(out).length ? out : null;
}

export function validSignature(payload: string, sig: string, secret: string) {
  const want = createHmac('sha256', secret).update(payload).digest('hex');
  return want.length === sig.length && timingSafeEqual(Buffer.from(want), Buffer.from(sig));
}
