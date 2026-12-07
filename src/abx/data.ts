/* MedWise antibiotic explorer: the data.
   Activity is the usual activity of each drug in adults, before local resistance is taken into account:
   2 = usually active, 1 = variable (resistance common, synergy only, or not preferred), 0 = no useful activity.
   `spec` holds one digit per organism group, in the order of ORGS.
   AWaRe groups follow the WHO AWaRe classification (2023). */

export type Rating = 0 | 1 | 2;

export const ORGS = [
  { id: 'strep', short: 'Strep', name: 'Streptococci', detail: 'S. pyogenes and penicillin-susceptible S. pneumoniae' },
  { id: 'mssa', short: 'MSSA', name: 'MSSA', detail: 'Methicillin-susceptible Staphylococcus aureus' },
  { id: 'mrsa', short: 'MRSA', name: 'MRSA', detail: 'Methicillin-resistant Staphylococcus aureus' },
  { id: 'efs', short: 'E. faecalis', name: 'E. faecalis', detail: 'Ampicillin-susceptible Enterococcus faecalis' },
  { id: 'vre', short: 'VRE', name: 'VRE', detail: 'Vancomycin-resistant enterococci, mostly E. faecium' },
  { id: 'ent', short: 'E. coli, Kleb.', name: 'E. coli, Klebsiella', detail: 'Enterobacterales without an ESBL or a carbapenemase' },
  { id: 'esbl', short: 'ESBL', name: 'ESBL producers', detail: 'ESBL-producing Enterobacterales (ceftriaxone-resistant)' },
  { id: 'cre', short: 'CRE', name: 'CRE', detail: 'Carbapenem-resistant Enterobacterales; in India mostly NDM and OXA-48 types' },
  { id: 'psa', short: 'Pseudo.', name: 'Pseudomonas', detail: 'Pseudomonas aeruginosa' },
  { id: 'acb', short: 'Acineto.', name: 'Acinetobacter', detail: 'Acinetobacter baumannii, often carbapenem-resistant in ICUs' },
  { id: 'anae', short: 'B. fragilis', name: 'Anaerobes', detail: 'Bacteroides fragilis group (gut anaerobes below the diaphragm)' },
  { id: 'atyp', short: 'Atypicals', name: 'Atypicals', detail: 'Mycoplasma, Chlamydophila and Legionella' },
  { id: 'rick', short: 'Scrub typhus', name: 'Scrub typhus', detail: 'Orientia tsutsugamushi and Rickettsia species' },
] as const;

export type OrgId = (typeof ORGS)[number]['id'];
export type Aware = 'Access' | 'Watch' | 'Reserve';
export type Route = 'IV' | 'IM' | 'Oral';

export interface Drug {
  id: string;
  name: string;
  aka?: string;
  cls: string;
  aware: Aware;
  routes: Route[];
  /** Does the dose change with kidney function? */
  renal: string;
  spec: string;
  /** Where the drug works, when narrower than "anywhere" */
  site?: string;
  notes: string[];
}

export const CLASSES = [
  'Penicillins', 'Cephalosporins', 'Carbapenems', 'Monobactam', 'Aminoglycosides', 'Fluoroquinolones',
  'Macrolides', 'Tetracyclines', 'Anti-MRSA agents', 'Polymyxins', 'Other',
] as const;

export const DRUGS: Drug[] = [
  // Penicillins
  { id: 'penicillin-g', name: 'Benzylpenicillin', aka: 'Penicillin G', cls: 'Penicillins', aware: 'Access', routes: ['IV', 'IM'], renal: 'Yes', spec: '2002000000000',
    notes: ['Drug of choice for streptococci and syphilis.', 'Broken down by staphylococcal penicillinase, so it does not cover S. aureus.'] },
  { id: 'ampicillin', name: 'Ampicillin', aka: 'Amoxicillin (oral)', cls: 'Penicillins', aware: 'Access', routes: ['IV', 'Oral'], renal: 'Yes', spec: '2002010000000',
    notes: ['Drug of choice for ampicillin-susceptible E. faecalis and for Listeria.', 'Most E. coli in India are now resistant, so do not rely on it for Gram-negative infection without a culture.'] },
  { id: 'cloxacillin', name: 'Cloxacillin', aka: 'Flucloxacillin', cls: 'Penicillins', aware: 'Access', routes: ['IV', 'Oral'], renal: 'No', spec: '1200000000000',
    notes: ['A first choice for MSSA, including bacteraemia, together with cefazolin.', 'Narrow: no Gram-negative or anaerobic cover.'] },
  { id: 'amox-clav', name: 'Amoxicillin-clavulanate', aka: 'Co-amoxiclav', cls: 'Penicillins', aware: 'Access', routes: ['IV', 'Oral'], renal: 'Yes', spec: '2202010000200',
    notes: ['Clavulanate adds MSSA and anaerobic cover to amoxicillin.', 'Not reliable for ESBL producers.', 'Can cause cholestatic hepatitis, more often in older patients and longer courses.'] },
  { id: 'amp-sulb', name: 'Ampicillin-sulbactam', cls: 'Penicillins', aware: 'Access', routes: ['IV'], renal: 'Yes', spec: '2202010001200',
    notes: ['Sulbactam itself acts on Acinetobacter.', 'For carbapenem-resistant Acinetobacter, IDSA 2026 prefers sulbactam-durlobactam with a carbapenem; high-dose ampicillin-sulbactam with a second agent is a bridge until it is available.'] },
  { id: 'pip-tazo', name: 'Piperacillin-tazobactam', cls: 'Penicillins', aware: 'Watch', routes: ['IV'], renal: 'Yes', spec: '2202021020200',
    notes: ['Broad cover including Pseudomonas and anaerobes.', 'For bacteraemia with a ceftriaxone-resistant E. coli or Klebsiella, it did worse than meropenem in the MERINO trial (JAMA 2018); use a carbapenem.', 'Extended or continuous infusion improves target attainment in the critically ill.'] },

  // Cephalosporins
  { id: 'cefazolin', name: 'Cefazolin', cls: 'Cephalosporins', aware: 'Access', routes: ['IV'], renal: 'Yes', spec: '2200010000000',
    notes: ['First generation. A first choice for MSSA and for surgical prophylaxis.'] },
  { id: 'cefuroxime', name: 'Cefuroxime', cls: 'Cephalosporins', aware: 'Watch', routes: ['IV', 'Oral'], renal: 'Yes', spec: '2100010000000',
    notes: ['Second generation. Adds H. influenzae and Moraxella cover; weaker against Gram-negatives than ceftriaxone.'] },
  { id: 'ceftriaxone', name: 'Ceftriaxone', aka: 'Cefotaxime', cls: 'Cephalosporins', aware: 'Watch', routes: ['IV', 'IM'], renal: 'No', spec: '2100020000000',
    notes: ['Third generation. Workhorse for community-acquired pneumonia, meningitis and pyelonephritis.', 'No enterococcal, Pseudomonas or anaerobic cover.', 'Inactive against ESBL producers, which are common in India; check the culture.', 'Can cause biliary sludge. Do not give with calcium-containing infusions in neonates.'] },
  { id: 'cefixime', name: 'Cefixime', aka: 'Cefpodoxime', cls: 'Cephalosporins', aware: 'Watch', routes: ['Oral'], renal: 'Yes', spec: '1000020000000',
    notes: ['An oral third-generation cephalosporin, used to step down from ceftriaxone (for example in enteric fever and diverticulitis).', 'Weak against pneumococci and no S. aureus cover.', 'Inactive against ESBL producers.'] },
  { id: 'ceftazidime', name: 'Ceftazidime', cls: 'Cephalosporins', aware: 'Watch', routes: ['IV'], renal: 'Yes', spec: '1000020020000',
    notes: ['Anti-pseudomonal, but weak against streptococci and does not cover S. aureus.', 'Shares a side chain with aztreonam: allergy to one can mean allergy to the other.'] },
  { id: 'cefepime', name: 'Cefepime', cls: 'Cephalosporins', aware: 'Watch', routes: ['IV'], renal: 'Yes', spec: '2100021020000',
    notes: ['Fourth generation. Covers Pseudomonas and keeps Gram-positive cover.', 'Not reliable for serious ESBL infection.', 'Can cause encephalopathy and seizures when the dose is not reduced in kidney failure.'] },
  { id: 'cefop-sulb', name: 'Cefoperazone-sulbactam', cls: 'Cephalosporins', aware: 'Watch', routes: ['IV'], renal: 'Yes (sulbactam)', spec: '1100021011100',
    notes: ['Widely used in India; the trial evidence is thinner than for other beta-lactam combinations.', 'Cefoperazone is cleared in bile.', 'Can prolong the INR (vitamin K) and cause a disulfiram-like reaction with alcohol.'] },
  { id: 'caz-avi', name: 'Ceftazidime-avibactam', cls: 'Cephalosporins', aware: 'Reserve', routes: ['IV'], renal: 'Yes', spec: '1000022120000',
    notes: ['Active against KPC and OXA-48 carbapenemases, but not metallo-beta-lactamases such as NDM.', 'For NDM producers, IDSA 2026 prefers aztreonam-avibactam or cefiderocol, with ceftazidime-avibactam plus aztreonam as the alternative.', 'NCDC–ICMR 2025 keeps it for culture-proven, susceptible CRE, not empiric use.', 'No Acinetobacter or anaerobic cover.'] },
  { id: 'ceftaroline', name: 'Ceftaroline', cls: 'Cephalosporins', aware: 'Reserve', routes: ['IV'], renal: 'Yes', spec: '2220020000000',
    notes: ['The cephalosporin that covers MRSA.', 'No Pseudomonas or ESBL cover.'] },

  // Carbapenems
  { id: 'meropenem', name: 'Meropenem', cls: 'Carbapenems', aware: 'Watch', routes: ['IV'], renal: 'Yes', spec: '2200022021200',
    notes: ['Drug of choice for serious ESBL infection.', 'Does not cover MRSA, E. faecium or atypicals.', 'Sharply lowers valproate levels; avoid the combination.', 'De-escalate when the culture allows: carbapenem use drives CRE.'] },
  { id: 'imipenem', name: 'Imipenem-cilastatin', cls: 'Carbapenems', aware: 'Watch', routes: ['IV'], renal: 'Yes', spec: '2201022021200',
    notes: ['Slightly better against E. faecalis than meropenem.', 'Higher seizure risk than meropenem, especially in kidney failure or CNS disease.'] },
  { id: 'ertapenem', name: 'Ertapenem', cls: 'Carbapenems', aware: 'Watch', routes: ['IV', 'IM'], renal: 'Yes', spec: '2200022000200',
    notes: ['Once daily, useful for ESBL infection outside the ICU.', 'No Pseudomonas or Acinetobacter cover.'] },

  // Monobactam
  { id: 'aztreonam', name: 'Aztreonam', cls: 'Monobactam', aware: 'Reserve', routes: ['IV'], renal: 'Yes', spec: '0000020010000',
    notes: ['Gram-negative only.', 'Not broken down by metallo-beta-lactamases (NDM), but usually inactivated by the ESBLs these organisms also carry, so for NDM producers it is given with avibactam (IDSA 2026).', 'Usually safe in penicillin allergy; avoid in ceftazidime allergy (shared side chain).'] },

  // Aminoglycosides
  { id: 'gentamicin', name: 'Gentamicin', cls: 'Aminoglycosides', aware: 'Access', routes: ['IV', 'IM'], renal: 'Yes', spec: '0101021111000',
    notes: ['Gram-positive activity is for synergy only (enterococcal and staphylococcal endocarditis).', 'Nephrotoxic and ototoxic; give once daily and check levels.', 'Poor in abscesses and acidic sites; not used alone except for urinary infection.'] },
  { id: 'amikacin', name: 'Amikacin', cls: 'Aminoglycosides', aware: 'Access', routes: ['IV', 'IM'], renal: 'Yes', spec: '0000021121000',
    notes: ['Often keeps activity against Gram-negatives resistant to gentamicin.', 'Nephrotoxic and ototoxic; give once daily and check levels.', 'Usually a partner drug, not monotherapy, outside the urinary tract.'] },

  // Fluoroquinolones
  { id: 'ciprofloxacin', name: 'Ciprofloxacin', cls: 'Fluoroquinolones', aware: 'Watch', routes: ['IV', 'Oral'], renal: 'Yes', spec: '0100011010020',
    notes: ['The only oral anti-pseudomonal, but resistance in E. coli and Pseudomonas is high in India.', 'Poor against S. pneumoniae.', 'Tendon rupture, QT prolongation, dysglycaemia and aortic aneurysm warnings.'] },
  { id: 'levofloxacin', name: 'Levofloxacin', cls: 'Fluoroquinolones', aware: 'Watch', routes: ['IV', 'Oral'], renal: 'Yes', spec: '2100011010020',
    notes: ['A respiratory quinolone: covers S. pneumoniae and atypicals.', 'Active against TB: avoid as empiric pneumonia therapy when TB is possible, since it can mask the diagnosis.', 'Tendon, QT and dysglycaemia warnings as for all quinolones.'] },
  { id: 'moxifloxacin', name: 'Moxifloxacin', cls: 'Fluoroquinolones', aware: 'Watch', routes: ['IV', 'Oral'], renal: 'No', spec: '2100011000120',
    notes: ['A respiratory quinolone with some anaerobic cover; no Pseudomonas cover.', 'Low urine levels: not for urinary infection.', 'Active against TB; the most QT-prolonging of the group.'] },

  // Macrolides
  { id: 'azithromycin', name: 'Azithromycin', aka: 'Clarithromycin', cls: 'Macrolides', aware: 'Watch', routes: ['IV', 'Oral'], renal: 'No', spec: '1000000000022',
    notes: ['Added to a beta-lactam for atypical cover in community-acquired pneumonia.', 'Pneumococcal resistance is common, so not used alone for pneumonia in sick patients.', 'An option for scrub typhus, including in pregnancy.', 'QT prolongation.'] },

  // Tetracyclines
  { id: 'doxycycline', name: 'Doxycycline', aka: 'Minocycline', cls: 'Tetracyclines', aware: 'Access', routes: ['IV', 'Oral'], renal: 'No', spec: '1110000000022',
    notes: ['Drug of choice for scrub typhus and other rickettsial fevers.', 'Covers atypicals and many community MRSA strains.', 'Usually avoided in pregnancy.'] },
  { id: 'tigecycline', name: 'Tigecycline', cls: 'Tetracyclines', aware: 'Reserve', routes: ['IV'], renal: 'No', spec: '2222222101220',
    notes: ['Very broad, but no Pseudomonas cover.', 'Low blood levels: a poor choice for bacteraemia.', 'Carries an FDA warning of higher all-cause mortality; keep it for when alternatives are unsuitable.', 'Nausea and vomiting are common.'] },

  // Anti-MRSA agents
  { id: 'vancomycin', name: 'Vancomycin', cls: 'Anti-MRSA agents', aware: 'Watch', routes: ['IV', 'Oral'], renal: 'Yes', spec: '2122000000000',
    notes: ['Standard MRSA therapy. For MSSA it is inferior to cloxacillin or cefazolin, so switch when the culture shows MSSA.', 'Dose by AUC or trough levels; nephrotoxic, more so with pip-tazo.', 'Oral vancomycin is not absorbed: it is used only for C. difficile.'] },
  { id: 'teicoplanin', name: 'Teicoplanin', cls: 'Anti-MRSA agents', aware: 'Watch', routes: ['IV', 'IM'], renal: 'Yes', spec: '2122000000000',
    notes: ['A glycopeptide like vancomycin, with less nephrotoxicity.', 'Needs loading doses to reach target levels.'] },
  { id: 'linezolid', name: 'Linezolid', cls: 'Anti-MRSA agents', aware: 'Reserve', routes: ['IV', 'Oral'], renal: 'No', spec: '2222200000000',
    notes: ['Covers MRSA and VRE; oral bioavailability is near 100%.', 'Myelosuppression, mainly after two weeks; check blood counts.', 'Serotonin syndrome with SSRIs and other serotonergic drugs.'] },
  { id: 'daptomycin', name: 'Daptomycin', cls: 'Anti-MRSA agents', aware: 'Reserve', routes: ['IV'], renal: 'Yes', spec: '2222200000000',
    notes: ['Bactericidal; used for MRSA bacteraemia and VRE.', 'Inactivated by lung surfactant: never use it for pneumonia.', 'Check CK weekly; myopathy.'] },

  // Polymyxins
  { id: 'colistin', name: 'Colistin', aka: 'Polymyxin B', cls: 'Polymyxins', aware: 'Reserve', routes: ['IV'], renal: 'Yes', spec: '0000011122000',
    notes: ['Last-line Gram-negative cover; usually given with a second active drug.', 'Proteus, Serratia and Providencia are naturally resistant.', 'Nephrotoxic and neurotoxic. Doses are written in units or as colistin base activity: check which one the order uses.'] },

  // Other
  { id: 'clindamycin', name: 'Clindamycin', cls: 'Other', aware: 'Access', routes: ['IV', 'Oral'], renal: 'No', spec: '1110000000100',
    notes: ['Added in necrotising soft-tissue infection to suppress toxin production.', 'Resistance in S. aureus and B. fragilis is common; inducible resistance shows on the D-test.', 'Among the antibiotics most linked to C. difficile.'] },
  { id: 'metronidazole', name: 'Metronidazole', cls: 'Other', aware: 'Access', routes: ['IV', 'Oral'], renal: 'No', spec: '0000000000200',
    notes: ['Anaerobes only, plus amoebae, Giardia and Trichomonas. Oral absorption is excellent.', 'Disulfiram-like reaction with alcohol; peripheral neuropathy with long courses.'] },
  { id: 'cotrimoxazole', name: 'Co-trimoxazole', aka: 'Trimethoprim-sulfamethoxazole', cls: 'Other', aware: 'Access', routes: ['IV', 'Oral'], renal: 'Yes', spec: '1220011000000',
    notes: ['Covers many MRSA strains; also the drug for Pneumocystis, Nocardia and Stenotrophomonas.', 'Raises potassium and creatinine; can suppress the marrow.'] },
  { id: 'nitrofurantoin', name: 'Nitrofurantoin', cls: 'Other', aware: 'Access', routes: ['Oral'], renal: 'Avoid if eGFR below 30', spec: '0002111000000', site: 'Lower urinary tract only',
    notes: ['For cystitis only: it does not reach useful levels in the kidney or the blood.', 'Usually active against E. coli, including ESBL producers; less so against Klebsiella, and not Proteus.'] },
  { id: 'fosfomycin', name: 'Fosfomycin (oral)', cls: 'Other', aware: 'Watch', routes: ['Oral'], renal: 'No (single dose)', spec: '0001111000000', site: 'Lower urinary tract only',
    notes: ['A single oral dose for uncomplicated cystitis, including ESBL E. coli.', 'Oral fosfomycin is not for pyelonephritis or bacteraemia.'] },
];

export const SOURCES = [
  'WHO AWaRe antibiotic book and classification, 2023: the Access, Watch and Reserve groups.',
  'IDSA 2026 guidance on the treatment of antimicrobial-resistant Gram-negative infections: ESBL, CRE, Pseudomonas and Acinetobacter notes.',
  'NCDC–ICMR National Treatment Guidelines for Antimicrobial Use in Infectious Disease Syndromes, version 2.0, November 2025.',
  'Harris PNA et al., MERINO trial, JAMA 2018: piperacillin-tazobactam vs meropenem for ceftriaxone-resistant bacteraemia.',
  'Activity ratings: a MedWise summary of the usual activity in standard antimicrobial references.',
];

export const rating = (d: Drug, i: number) => Number(d.spec[i]) as Rating;
