/**
 * Review Mode: finds every item in /src/data with reviewed: false (and every TODO_VERIFY),
 * so the clinical lead can check each fact and set reviewed: true in the JSON file.
 */
const files = import.meta.glob('../data/**/*.json', { eager: true, import: 'default' }) as Record<string, unknown>;

export interface ReviewItem {
  id: string;
  file: string;
  path: string;
  label: string;
  source: string | null;
  todo: boolean;
}

function hasTodo(v: unknown): boolean {
  if (typeof v === 'string') return v.includes('TODO_VERIFY');
  if (Array.isArray(v)) return v.some(hasTodo);
  if (v && typeof v === 'object') return Object.values(v).some(hasTodo);
  return false;
}

function walk(node: unknown, file: string, path: string, out: ReviewItem[], parent = '') {
  if (Array.isArray(node)) {
    node.forEach((n, i) => walk(n, file, `${path}[${i}]`, out, parent));
    return;
  }
  if (!node || typeof node !== 'object') return;
  const obj = node as Record<string, unknown>;
  if (obj.reviewed === false) {
    const key = path.split('.').pop() ?? path;
    const own = obj.name ?? obj.title ?? obj.id;
    const label = own ? String(own) : parent ? `${parent} · ${key}` : path;
    out.push({
      id: `${file}:${path}`,
      file,
      path,
      label,
      source: typeof obj.source === 'string' ? obj.source : null,
      todo: hasTodo(obj),
    });
  }
  for (const [k, v] of Object.entries(obj)) {
    if (v && typeof v === 'object') walk(v, file, path ? `${path}.${k}` : k, out, String(obj.name ?? obj.title ?? obj.id ?? parent));
  }
}

export function scanReviewItems(): ReviewItem[] {
  const out: ReviewItem[] = [];
  for (const [p, data] of Object.entries(files)) {
    const file = 'src/data/' + p.replace('../data/', '');
    walk(data, file, '', out);
  }
  return out;
}
