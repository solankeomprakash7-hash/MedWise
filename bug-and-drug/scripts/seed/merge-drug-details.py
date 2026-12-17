"""Merge the drug-details-*.py batches into data/drugs.json. Re-runnable."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parents[2]
D = {}
for n in range(1, 5):
    ns = {}
    exec((root / f'scripts/seed/drug-details-{n}.py').read_text(), ns)
    for k in ns['D']:
        assert k not in D, f'duplicate {k}'
    D.update(ns['D'])
cns = {}
exec((root / 'scripts/seed/drug-combos.py').read_text(), cns)
COMBOS = cns['C']
path = root / 'data/drugs.json'
drugs = json.loads(path.read_text())
ids = [d['id'] for d in drugs]
missing = [i for i in ids if i not in D]; extra = [k for k in D if k not in ids]
assert not missing and not extra, (missing, extra)
ORDER = ['id','name','aka','class','aware','aware_note','routes','mechanism','summary','doses','dose_source','renal_adjustment','hepatic_adjustment','pregnancy','administration','toxicities','monitoring','interactions','quirks','india_notes','brands','brands_note','combos','sources','reviewed']
out = []
for d in drugs:
    x = D[d['id']]
    d['doses'] = [{'setting': s, 'dose': v} for s, v in x['d']]
    d['renal_adjustment'] = x['r']
    if x.get('h'): d['hepatic_adjustment'] = x['h']
    if x.get('p'): d['pregnancy'] = x['p']
    d['administration'] = x.get('a', [])
    d['toxicities'] = x['t']
    d['monitoring'] = x.get('m', [])
    d['interactions'] = x.get('i', [])
    d['brands'] = sorted(x.get('b', []), key=str.lower)
    if x.get('bn'): d['brands_note'] = x['bn']
    d['combos'] = [{'kind': k, 'with': w, **({'drug': i} if i else {}), 'note': n} for k, w, i, n in COMBOS.get(d['id'], [])]
    if not d['combos']: d.pop('combos')
    if 'product-label' not in d['sources']: d['sources'].append('product-label')
    out.append({k: d[k] for k in ORDER if k in d} | {k: v for k, v in d.items() if k not in ORDER})
path.write_text(json.dumps(out, indent=2, ensure_ascii=False) + '\n')
print('merged', len(out), 'brands', sum(len(d['brands']) for d in out), 'doses', sum(len(d['doses']) for d in out))
