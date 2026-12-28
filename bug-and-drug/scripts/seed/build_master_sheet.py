"""Builds data/drugs.json, data/organisms.json and data/coverage.json from the seed knowledge base.

    python3 scripts/seed/build_master_sheet.py

Safe to re-run: any cell, drug or organism already marked "reviewed": true in the data files is kept exactly as it is.
It stops with an error if a drug is rated active against an organism that is intrinsically resistant to it.
"""
import json, os, sys
from collections import OrderedDict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
from organisms import ORGANISMS          # noqa: E402
from drugs import DRUGS                  # noqa: E402
from doses import DOSES
from spectrum import SPECTRUM            # noqa: E402

E, H = 'eucast-expected', 'harrison-22'
KEY2ID = {o[0]: o[1] for o in ORGANISMS}
ORG_KEYS = [o[0] for o in ORGANISMS]
DRUG_IDS = [d[0] for d in DRUGS]
DRUG = {d[0]: d for d in DRUGS}
RATING = {'P': 'preferred', 'A': 'active', 'U': 'urinary_only', 'C': 'combination_only', 'V': 'variable', '-': 'not_active'}

def keys(s): return s.split()
def by_class(*classes): return [d[0] for d in DRUGS if d[3] in classes]

ENTEROBACTERALES = keys('eco eco_esbl kpn kpn_esbl pmir ecl cfr sma mmo styphi nts shig cre_kpc cre_oxa48 cre_ndm')
NONFERM = keys('pae pae_dtr aba crab steno bpse bcep')
OTHER_GN = keys('hflu mcat nmen ngon bper pmul vcho campy hpyl bruc')
GN_ANA = keys('bfrag prev fuso')
GN_INTRA = keys('cpneu ctra legio orientia rick coxiella')
SPIRO = keys('tpal lepto borrelia')
GP = keys('gas gbs viridans spn spn_r mssa mrsa cons ssap efs efm vre listeria cdiph cjei banth bcer nocardia pepto cperf cdiff actino')
ENTEROCOCCI = keys('efs efm vre')
ANAEROBES = keys('bfrag prev fuso pepto cperf cdiff actino')
MYCOBACTERIA = keys('mtb mac mabs mlep')

PEN_NARROW = keys('benzylpenicillin benzathine-penicillin phenoxymethylpenicillin cloxacillin')
GLYCO = by_class('glycopeptides')
AMINOGLYCOSIDES = by_class('aminoglycosides')
POLYMYXINS = by_class('polymyxins')
CEPHS = by_class('cephalosporins') + keys('ceftazidime-avibactam ceftolozane-tazobactam cefepime-enmetazobactam')
BETA_LACTAMS = by_class('penicillins', 'cephalosporins', 'carbapenems', 'penems', 'monobactams', 'newer-bl-bli')
TETRAS = keys('doxycycline minocycline tetracycline')
GLYCYL = keys('tigecycline eravacycline omadacycline')
FIRST_GEN = keys('cefazolin cefalexin cefadroxil')
EARLY_BL = keys('ampicillin amoxicillin amoxicillin-clavulanate ampicillin-sulbactam') + FIRST_GEN
ORAL_3G = keys('ceftriaxone cefotaxime cefixime cefpodoxime')

# (organisms, drugs, reason for the cell, short label for the organism page, source)
INTRINSIC = [
  (ENTEROBACTERALES + NONFERM, PEN_NARROW + GLYCO + keys('daptomycin linezolid tedizolid fusidic-acid clindamycin erythromycin clarithromycin roxithromycin lefamulin fidaxomicin quinupristin-dalfopristin'),
   'Intrinsic resistance: Gram-negative bacilli keep this drug out (outer membrane) or lack its target.',
   'Benzylpenicillin, cloxacillin, glycopeptides, daptomycin, oxazolidinones, clindamycin, macrolides, fusidic acid', E),
  ([k for k in ENTEROBACTERALES if k not in ('styphi', 'nts', 'shig')] + NONFERM, ['azithromycin'],
   'Intrinsic resistance: azithromycin is not reliable against these Gram-negative bacilli.', 'Azithromycin', E),
  (OTHER_GN + GN_ANA + GN_INTRA + SPIRO, GLYCO + ['daptomycin'],
   'Intrinsic resistance: too large to cross the Gram-negative outer membrane.', 'Glycopeptides and daptomycin', E),
  (GP, ['aztreonam', 'aztreonam-avibactam'] + POLYMYXINS,
   'Intrinsic resistance: Gram-positives lack the target of this Gram-negative-only drug.', 'Aztreonam and polymyxins', E),
  (ENTEROCOCCI, [c for c in CEPHS if c not in ('ceftaroline', 'ceftobiprole')],
   'Intrinsic resistance: enterococcal PBPs bind cephalosporins poorly.', 'Cephalosporins', E),
  (ENTEROCOCCI, ['clindamycin'], 'Intrinsic resistance: enterococci are resistant to clindamycin.', 'Clindamycin', E),
  (['efs'], ['quinupristin-dalfopristin'], 'Intrinsic resistance: E. faecalis is resistant to quinupristin-dalfopristin.', 'Quinupristin-dalfopristin', E),
  (ENTEROCOCCI, ['co-trimoxazole', 'trimethoprim'], 'Enterococci take up folate from the patient, so folate blockers fail in vivo.', 'Co-trimoxazole (fails in vivo)', E),
  (['listeria'], CEPHS, 'Intrinsic resistance: Listeria is resistant to all cephalosporins.', 'Cephalosporins', E),
  (['kpn', 'kpn_esbl'], ['ampicillin', 'amoxicillin'], 'Intrinsic resistance: Klebsiella makes a chromosomal penicillinase (SHV-1).', 'Ampicillin and amoxicillin', E),
  (['ecl', 'cfr'], EARLY_BL + ['cefoxitin', 'cefotetan'], 'Intrinsic resistance: chromosomal AmpC destroys this drug.', 'Aminopenicillins (± inhibitors), first-generation cephalosporins, cefoxitin', E),
  (['sma'], EARLY_BL + ['cefuroxime'], 'Intrinsic resistance: chromosomal AmpC destroys this drug.', 'Aminopenicillins (± inhibitors), first- and second-generation cephalosporins', E),
  (['sma', 'pmir', 'mmo'], POLYMYXINS, 'Intrinsic resistance to polymyxins.', 'Polymyxins', E),
  (['mmo'], keys('ampicillin amoxicillin amoxicillin-clavulanate cefuroxime') + FIRST_GEN, 'Intrinsic resistance: chromosomal AmpC destroys this drug.', 'Aminopenicillins, first- and second-generation cephalosporins', E),
  (['pmir', 'mmo'], TETRAS + ['tigecycline', 'nitrofurantoin'], 'Intrinsic resistance (Proteus and Morganella).', 'Tetracyclines, tigecycline, nitrofurantoin', E),
  (['pae', 'pae_dtr'], EARLY_BL + keys('pivmecillinam cefaclor cefprozil cefdinir cefuroxime cefoxitin cefotetan ceftaroline ertapenem faropenem chloramphenicol co-trimoxazole trimethoprim nitrofurantoin methenamine nalidixic-acid') + ORAL_3G + TETRAS + GLYCYL,
   'Intrinsic resistance: Pseudomonas excludes or pumps out this drug.', 'Most penicillins and cephalosporins, ertapenem, tetracyclines, tigecycline, co-trimoxazole, chloramphenicol', E),
  (['aba', 'crab'], keys('ampicillin amoxicillin amoxicillin-clavulanate pivmecillinam cefoxitin aztreonam ertapenem trimethoprim fosfomycin-oral fosfomycin-iv chloramphenicol') + FIRST_GEN + ORAL_3G,
   'Intrinsic resistance (Acinetobacter baumannii).', 'Aminopenicillins, early cephalosporins, aztreonam, ertapenem, trimethoprim, fosfomycin', E),
  (['steno'], keys('ampicillin amoxicillin amoxicillin-clavulanate ampicillin-sulbactam piperacillin-tazobactam cefuroxime cefoxitin imipenem-cilastatin meropenem ertapenem doripenem faropenem imipenem-relebactam meropenem-vaborbactam fosfomycin-oral fosfomycin-iv') + FIRST_GEN + ORAL_3G + AMINOGLYCOSIDES,
   'Intrinsic resistance: S. maltophilia has two chromosomal β-lactamases (L1 hydrolyses carbapenems) and is aminoglycoside-resistant.', 'Carbapenems, most β-lactams, aminoglycosides', E),
  (['bpse'], AMINOGLYCOSIDES + POLYMYXINS + keys('benzylpenicillin ampicillin amoxicillin') + FIRST_GEN,
   'Intrinsic resistance: B. pseudomallei resists aminoglycosides, polymyxins and early β-lactams.', 'Aminoglycosides, polymyxins, early β-lactams', H),
  (['bcep'], AMINOGLYCOSIDES + POLYMYXINS, 'Intrinsic resistance: B. cepacia resists aminoglycosides and polymyxins.', 'Aminoglycosides and polymyxins', E),
  (['nmen', 'ngon'], POLYMYXINS, 'Intrinsic resistance: Neisseria resist polymyxins.', 'Polymyxins', E),
  (ANAEROBES, AMINOGLYCOSIDES, 'Intrinsic resistance: aminoglycoside uptake needs oxygen, so anaerobes are resistant.', 'Aminoglycosides', E),
  (GN_ANA, ['aztreonam'], 'Intrinsic resistance: no useful activity against anaerobes.', 'Aztreonam', E),
  (['actino'], ['metronidazole', 'ornidazole', 'tinidazole', 'secnidazole'], 'Intrinsic resistance: Actinomyces is resistant to nitroimidazoles.', 'Metronidazole', 'sanford'),
  (['myco'], BETA_LACTAMS + GLYCO + ['fosfomycin-oral', 'fosfomycin-iv'], 'Intrinsic resistance: Mycoplasma has no cell wall.', 'All cell-wall drugs (β-lactams, glycopeptides, fosfomycin)', H),
  (keys('cpneu legio orientia rick coxiella'), BETA_LACTAMS, 'Lives inside cells, where β-lactams do not work.', 'β-lactams (intracellular organism)', H),
  (keys('orientia rick'), AMINOGLYCOSIDES, 'Lives inside cells, where aminoglycosides do not work.', 'Aminoglycosides', H),
]

GROUP_DEFAULT = [
  (MYCOBACTERIA, 'Not part of any mycobacterial regimen.'),
  (['cdiff'], 'Not used for C. difficile infection.'),
]
DEFAULT_REASON = 'Not a reliable treatment for this organism.'
DEFAULT_SOURCE = 'sanford'
DEFAULT_ACTIVE = 'Reliably active against susceptible strains.'

INDIA = {
  ('amoxicillin', 'eco'): 'Ampicillin resistance is very common in Indian E. coli isolates.',
  ('ceftriaxone', 'eco'): 'Check the culture: ceftriaxone resistance is common in Indian hospital E. coli.',
  ('piperacillin-tazobactam', 'eco_esbl'): 'Use a carbapenem for serious ESBL infection in India.',
  ('piperacillin-tazobactam', 'pae'): 'Resistance is frequent in Indian ICU isolates.',
  ('meropenem', 'eco_esbl'): 'Indian national guidelines also reserve carbapenems for proven or strongly suspected ESBL infection.',
  ('meropenem', 'pae'): 'Carbapenem-resistant Pseudomonas is frequent in Indian ICUs.',
  ('nitrofurantoin', 'eco_esbl'): 'Valuable in India, where ESBL cystitis is common.',
  ('ceftazidime-avibactam', 'cre_oxa48'): 'In India OXA-48-like and NDM enzymes often occur together: confirm the enzyme before relying on it.',
  ('ceftazidime-avibactam', 'cre_ndm'): 'NDM is the commonest carbapenemase in India.',
  ('ciprofloxacin', 'styphi'): 'Quinolone non-susceptible S. Typhi is now the norm across India.',
  ('ceftriaxone', 'styphi'): 'Ceftriaxone-resistant (XDR) typhoid has spread from Pakistan; watch for failure.',
  ('colistin', 'crab'): 'Colistin resistance is reported in Indian ICUs.',
}


def build():
  errors, cells = [], OrderedDict()
  intr = {}  # (drug, org) -> rule
  for orgs, drugs, reason, label, src in INTRINSIC:
    for d in drugs:
      if d not in DRUG: errors.append(f'intrinsic rule names unknown drug {d}')
      for o in orgs:
        if o not in KEY2ID: errors.append(f'intrinsic rule names unknown organism {o}')
        intr.setdefault((d, o), (reason, label, src))

  for d in SPECTRUM:
    if d not in DRUG: errors.append(f'spectrum for unknown drug {d}')
  for d in DRUG_IDS:
    if d not in SPECTRUM: errors.append(f'no spectrum for drug {d}')
    explicit = {}
    for (ks, rating, reason, src, note) in SPECTRUM.get(d, []):
      for k in keys(ks):
        if k not in KEY2ID: errors.append(f'{d}: unknown organism key {k}'); continue
        if k in explicit: errors.append(f'{d}: {k} rated twice')
        if rating not in RATING: errors.append(f'{d}: bad rating {rating}')
        if rating in 'PUCV' and not reason: errors.append(f'{d} × {k}: rating {rating} needs a reason')
        explicit[k] = (rating, reason, src, note)
    for k in ORG_KEYS:
      rule = intr.get((d, k))
      if k in explicit:
        rating, reason, src, note = explicit[k]
        if rule and rating != '-':
          errors.append(f'{d} × {k} is rated {rating} but the organism is intrinsically resistant ({rule[1]})')
        reason = reason or (DEFAULT_ACTIVE if rating == 'A' else (rule[0] if rule else DEFAULT_REASON))
        src = src or DEFAULT_SOURCE
      else:
        rating, note = '-', None
        if rule:
          reason, src = rule[0], rule[2]
        else:
          reason = next((r for orgs, r in GROUP_DEFAULT if k in orgs), DEFAULT_REASON)
          src = DEFAULT_SOURCE
      cell = OrderedDict(drug=d, organism=KEY2ID[k], rating=RATING[rating], reason=reason)
      if (d, k) in INDIA: cell['india_note'] = INDIA[(d, k)]
      cell['source'] = src
      cell['reviewed'] = False
      if note: cell['review_note'] = note
      cells[(d, KEY2ID[k])] = cell
  return errors, cells, intr


def main():
  errors, cells, intr = build()
  if errors:
    print('Master sheet NOT written. Problems:'); [print('  •', e) for e in errors]; sys.exit(1)

  data = os.path.join(ROOT, 'data')
  def load(name):
    p = os.path.join(data, name)
    return json.load(open(p)) if os.path.exists(p) else []

  # Keep anything a reviewer has approved
  kept = 0
  for old in load('coverage.json'):
    k = (old['drug'], old['organism'])
    if old.get('reviewed') and k in cells:
      cells[k] = old; kept += 1

  # Organisms: metadata + intrinsic labels + drugs of choice derived from "preferred" cells
  old_orgs = {o['id']: o for o in load('organisms.json')}
  orgs_out = []
  for (k, oid, name, short, group, gram, shape, oxygen, habitat, infections, extra) in ORGANISMS:
    if old_orgs.get(oid, {}).get('reviewed'):
      orgs_out.append(old_orgs[oid]); continue
    labels = []
    for (d, o), (_, label, _) in intr.items():
      if o == k and label not in labels: labels.append(label)
    preferred = [DRUG[d][1] for d in DRUG_IDS if cells[(d, oid)]['rating'] == 'preferred']
    srcs = ['harrison-22', 'sanford'] + (['eucast-expected'] if labels else []) + (['icmr-amrsn'] if extra.get('india_resistance') else [])
    o = OrderedDict(id=oid, name=name, short=short)
    if extra.get('phenotype_of'): o['phenotype_of'] = extra['phenotype_of']
    o.update(group=group, gram=gram, shape=shape, oxygen=oxygen, habitat=habitat, infections=infections, intrinsic_resistance=labels)
    if extra.get('india_resistance'): o['india_resistance'] = extra['india_resistance']
    o.update(drugs_of_choice=preferred, sources=srcs, reviewed=False)
    orgs_out.append(o)

  old_drugs = {d['id']: d for d in load('drugs.json')}
  drugs_out = []
  for (did, name, aka, cls, aware, routes, mech, summary, x) in DRUGS:
    if old_drugs.get(did, {}).get('reviewed'):
      drugs_out.append(old_drugs[did]); continue
    d = OrderedDict(id=did, name=name)
    if aka: d['aka'] = aka
    d.update({'class': cls, 'aware': aware})
    if x.get('aware_note'): d['aware_note'] = x['aware_note']
    d.update(routes=routes, mechanism=mech, summary=summary)
    if did in DOSES:
      d['doses'] = [OrderedDict(setting=a, dose=b) for a, b in DOSES[did][1]]
      d['dose_source'] = DOSES[did][0]
    if x.get('renal'): d['renal_adjustment'] = x['renal']
    d.update(toxicities=x.get('tox', []), interactions=x.get('inter', []), quirks=x.get('quirks', []), india_notes=x.get('india', []),
             sources=['harrison-22', 'sanford', 'who-aware-2023'], reviewed=False)
    drugs_out.append(d)

  def dump(name, obj):
    with open(os.path.join(data, name), 'w') as f:
      json.dump(obj, f, indent=1, ensure_ascii=False); f.write('\n')
  dump('drugs.json', drugs_out)
  dump('organisms.json', orgs_out)
  dump('coverage.json', list(cells.values()))

  from collections import Counter
  c = Counter(x['rating'] for x in cells.values())
  print(f'Master sheet written: {len(drugs_out)} drugs × {len(orgs_out)} organisms = {len(cells)} cells')
  print(f'  kept {kept} reviewer-approved cells unchanged')
  print('  ratings:', dict(c))
  print('  cells flagged with a review note:', sum(1 for x in cells.values() if x.get('review_note')))


if __name__ == '__main__':
  main()
