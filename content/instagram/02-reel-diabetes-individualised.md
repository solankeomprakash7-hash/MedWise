# Reel: Same HbA1c, different drug (type 2 diabetes)

Persona: a forward-looking internal medicine resident who uses AI to support clinical decisions and looks at the whole patient.
Tone: informative, "we", not casual, not bossy. Talking head, ~85 s at 170 wpm (safety section adds ~25 s; see note on splitting).
Hook: "Five patients. Same HbA1c of 8.5. Five different first drugs." scored 61 (OK) on hookscore.py.

## Script

```
Five patients. Same HbA1c of 8.5. Five different first drugs.
On paper, all five need better sugar control.
But when we look at the whole patient, the choice changes.
A 48-year-old who had an MI last year.
We'd pick a GLP-1 agonist or an SGLT2 inhibitor.
One with proven heart benefit.
His heart decides the drug. Not his HbA1c.
A 62-year-old with heart failure.
An SGLT2 inhibitor. It cuts heart failure admissions.
A 55-year-old with CKD and protein in the urine.
SGLT2 inhibitor again, here to protect the kidney.
A 36-year-old with obesity and fatty liver.
A GLP-1 based drug. Weight and liver become the targets.
A frail 78-year-old who lives alone.
We avoid sulfonylureas and insulin where we can.
A hypo, for her, can mean a fall and a fracture.
Before any of these, we check what could go wrong.
GLP-1 drugs: past pancreatitis, gallstones, family history of thyroid cancer.
SGLT2 inhibitors: genital infections.
And euglycaemic DKA in fasting or surgery.
Pioglitazone: weight gain and fluid. Avoided in heart failure.
Sulfonylureas: hypos and weight gain.
Metformin: kidney function and vitamin B12.
Then there's cost, eGFR, ten other medicines, the latest guideline.
That's a lot to hold on a 40-bed ward round.
This is where we use AI.
It lays the whole patient out against the guideline.
The judgement stays ours. AI checks we haven't missed anything.
Same HbA1c of 8.5. Five patients. Five different drugs.
```

On-screen text for the first frame: **HbA1c 8.5 ×5 = 5 different drugs**

## Research brief: how the drug choice changes with the patient (T2D)

Basis: ADA Standards of Care in Diabetes (Section 9, Pharmacologic Approaches; 2025 and 2026 editions). Under these
standards, the choice of agent follows comorbidity, hypoglycaemia risk, weight, cost and patient preference, and organ protection is
pursued **independently of HbA1c**.

| Patient profile | Preferred choice | Why | Avoid / caution |
|---|---|---|---|
| Established ASCVD or high CV risk (e.g., MI last year) | GLP-1 RA or SGLT2i with proven CV benefit | Reduces MACE regardless of HbA1c | |
| Heart failure (HFrEF or HFpEF) | SGLT2i | Fewer HF hospitalisations, lower CV death | Pioglitazone (fluid retention); saxagliptin |
| CKD (eGFR ≥20, especially with albuminuria) | SGLT2i; GLP-1 RA (semaglutide) as an add-on or alternative; consider finerenone if albuminuric | Slows CKD progression | Metformin dose reduced at eGFR 30–45, stopped <30; many SUs |
| Obesity | GLP-1 RA or dual GIP/GLP-1 RA (tirzepatide) | Weight management is now a treatment goal in its own right | SU, insulin, pioglitazone (weight gain) |
| MASLD / MASH (fatty liver) | GLP-1 RA, tirzepatide, pioglitazone | Liver benefit | |
| Older, frail, falls, lives alone | Relaxed target (<8.0% or simplified); DPP-4i or metformin; de-intensify | Hypoglycaemia → falls, fractures, cognitive harm | SU (especially glibenclamide), complex insulin regimens |
| Very high HbA1c (>10%) or catabolic (weight loss, ketosis) | Insulin | Rapid control; also rule out type 1 / LADA in lean, young patients | |
| Cost-limited (common in Indian OPD) | Metformin; generic SGLT2i; gliclazide over glibenclamide if an SU is needed | Generic SGLT2i now costs a fraction of the brand price | |
| Pregnancy | Insulin | Safety data | Most oral agents |


## Safety checks before prescribing (by drug class)

| Drug class | Check before prescribing | Key side effects | Contraindicated / avoid |
|---|---|---|---|
| Metformin | eGFR (reduce dose at 30–45, stop <30); B12 on long-term use; alcohol, liver disease; hold around iodinated contrast if eGFR low or unstable | GI upset; B12 deficiency (can mimic or worsen neuropathy); lactic acidosis (rare) | eGFR <30; decompensated liver disease; hypoxia/shock; acute illness with dehydration |
| Sulfonylureas | Age, renal function, meal pattern (fasting/Ramadan), lives alone | Hypoglycaemia; weight gain | Glibenclamide in elderly/CKD (prefer gliclazide); caution in G6PD deficiency |
| Pioglitazone | HF symptoms, oedema, fracture risk, bladder cancer history | Weight gain; fluid retention; fractures (especially women); macular oedema | Symptomatic HF (NYHA III–IV contraindicated); active or past bladder cancer, unexplained haematuria |
| DPP-4 inhibitors | Pancreatitis history; HF (saxagliptin/alogliptin); LFTs for vildagliptin | Pancreatitis (rare); joint pain; bullous pemphigoid | Prior pancreatitis (caution); saxagliptin in HF; not with a GLP-1 RA (no added benefit) |
| SGLT2 inhibitors | Genital/urinary infection history; volume status, diuretics, elderly; ketogenic diet, fasting, alcohol; planned surgery (stop about 3 days before, 4 for ertugliflozin); eGFR to start | Genital mycotic infections; volume depletion; euglycaemic DKA; Fournier's gangrene (rare); amputation signal (canagliflozin) | Type 1 diabetes / ketosis-prone; acute illness (sick-day rules: pause); not started for glucose when eGFR is very low |
| GLP-1 RA / tirzepatide | Pancreatitis history; gallstones/gallbladder disease; personal or family history of medullary thyroid cancer or MEN2; retinopathy status (rapid HbA1c fall may worsen it); gastroparesis; pregnancy plans; tirzepatide and oral contraceptives (add a barrier method for 4 weeks after starting and after each dose increase) | Nausea, vomiting, constipation; gallstones; pancreatitis (rare); aspiration risk at anaesthesia | Personal/family MTC or MEN2; prior pancreatitis (avoid or use with caution); pregnancy; severe gastroparesis |
| Insulin | Hypoglycaemia awareness, vision, dexterity, who gives the dose, cost of strips | Hypoglycaemia; weight gain | None absolute; simplify in frail elderly |

Sources: ADA Standards of Care 2025/2026, Section 9 (above), and product labels (FDA prescribing information) for class warnings.

### Note on length
At ~85 s the reel carries two ideas: choosing by patient, and checking safety. The skill's rule is one idea per reel. Two alternatives:
1. Post the 59 s version (without the safety block) and make **Part 2: "Before we prescribe"** as its own reel, or as a carousel with one drug class per slide.
2. Keep the 85 s version, and put the safety table in a carousel linked from the caption.

### Indian context (prices change; verify before quoting on camera)
- Empagliflozin generics launched in India in March 2025. Reported prices were around ₹5.50 per tablet vs ₹59 for the brand.
- Dapagliflozin has been generic in India since its patent expired in October 2020, with about 200 brands.
- Semaglutide's Indian patent expired on 20 March 2026. Generics launched from about ₹1,300 a month, down from ₹10,000+ for the brand.
  Organ-protective drugs are no longer limited to patients who can pay for brands, which makes individualised choices practical in India.

### Where AI fits (for the narrative)
Clinical decision support can lay out eGFR, CV history, weight, fall risk, cost and current drugs against the guideline, and show
the rule it applied. The clinician still makes the decision. Keep this framing; avoid claims that AI "chooses the drug".

### Sources
- ADA Standards of Care 2025, Section 9: https://pubmed.ncbi.nlm.nih.gov/39651989/
- ADA Standards of Care 2026 (Diabetes Care 2026;49(Suppl 1):S183–S215, doi 10.2337/dc26-S009): https://pmc.ncbi.nlm.nih.gov/articles/PMC12690185
- 2026 Standards factsheet: https://diabetesonthenet.com/diabetes-primary-care/factsheet-2026-ada-standards
- Empagliflozin generics in India: https://thepharmaletter.com/mankind-pharma-launches-generic-empagliflozin-in-india
- Dapagliflozin generics in India: https://www.business-standard.com/health/generics-surge-as-patent-expiry-restores-mkt-pulse-boosting-drug-volumes-125031300913_1.html
- Semaglutide generics in India: https://www.businesstoday.in/industry/pharma/story/generic-semaglutide-hits-india-prices-fall-90-as-companies-compete-for-diabetic-patients-521707-2026-03-21
