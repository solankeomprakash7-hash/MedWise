"""Writes data/amrsn-2025.json: susceptibility % copied by hand from the ICMR AMRSN Annual Report 2025.
Columns: setting = all, OPD, ward, ICU; region = national, north, south, west, central, east; total = all samples.
None = not given (fewer than 30 isolates, or not tested)."""
import json, pathlib
N = None
COL = "Colistin: the report gives the intermediate %, as colistin has no susceptible category."
def r(drug, name, *s): return {"drug": drug, "name": name, "s": list(s)}
E = [
 {"orgs": ["escherichia-coli"], "table": "2.2", "sample": "All samples except faeces and urine", "axis": "setting", "n": [13876, 3060, 8931, 1885], "rows": [
  r("piperacillin-tazobactam","Piperacillin-tazobactam",42.6,51.2,41,36.5), r("cefotaxime","Cefotaxime",18.4,24.5,17.7,10.5),
  r("ceftazidime","Ceftazidime",24.7,33.5,23,17.8), r("ertapenem","Ertapenem",60.5,67.1,59.7,53.8),
  r("imipenem-cilastatin","Imipenem",63.1,69.1,63,54.8), r("meropenem","Meropenem",65.3,71.6,64.7,58.2),
  r("colistin","Colistin",99.8,99.7,99.9,99.8), r("amikacin","Amikacin",73,75,73.7,66.4),
  r("ciprofloxacin","Ciprofloxacin",9,11.5,8.7,6.6), r("levofloxacin","Levofloxacin",18.2,22.8,17.1,14.8),
  r("minocycline","Minocycline",67.5,70.1,67.7,62.2), r("cefoperazone-sulbactam","Cefoperazone-sulbactam",53.3,61.6,51.8,46.3),
  r("ceftazidime-avibactam","Ceftazidime-avibactam",51.5,58.3,51.6,39.8), r("tigecycline","Tigecycline",93,91.6,93.5,92.3)],
  "notes": [COL, "Ceftazidime-avibactam was tested only on carbapenem-resistant isolates."]},
 {"orgs": ["klebsiella-pneumoniae"], "table": "2.3", "sample": "All samples except faeces and urine", "axis": "setting", "n": [14161, 2733, 8003, 3425], "rows": [
  r("piperacillin-tazobactam","Piperacillin-tazobactam",29.2,43.4,28.8,18.7), r("cefotaxime","Cefotaxime",23.8,36.5,22.8,14.9),
  r("ceftazidime","Ceftazidime",27.3,46.3,25.7,13.5), r("ertapenem","Ertapenem",39.3,56.4,39.1,26.1),
  r("imipenem-cilastatin","Imipenem",36.5,52.9,36.2,24.9), r("meropenem","Meropenem",40.4,60,39.6,26.3),
  r("colistin","Colistin",98.6,99.4,98.9,97.2), r("amikacin","Amikacin",44.5,59.7,44.7,32.1),
  r("ciprofloxacin","Ciprofloxacin",19.7,32,18.7,12), r("levofloxacin","Levofloxacin",28.8,44.3,27.6,17.3),
  r("minocycline","Minocycline",50.1,58.4,51.6,40.3), r("cefoperazone-sulbactam","Cefoperazone-sulbactam",38.1,55.4,37.2,25.7),
  r("ceftazidime-avibactam","Ceftazidime-avibactam",37.7,49,36.6,32.8), r("tigecycline","Tigecycline",79.3,78.9,80.8,75.7)],
  "notes": [COL, "Ceftazidime-avibactam was tested only on carbapenem-resistant isolates."]},
 {"orgs": ["mssa"], "table": "6.2", "sample": "All samples except urine and faeces (MSSA)", "axis": "setting", "n": None, "rows": [
  r("vancomycin","Vancomycin",100,100,100,100), r("teicoplanin","Teicoplanin",100,100,100,100),
  r("linezolid","Linezolid",96.1,96.7,95.6,96.9), r("tetracycline","Tetracycline",94.8,94.9,94.3,97.1),
  r("co-trimoxazole","Co-trimoxazole",86.8,86.8,86.9,85.3), r("clindamycin","Clindamycin",83.8,84.1,83.8,82.3),
  r("erythromycin","Erythromycin",47.6,47.7,47,51.1), r("ciprofloxacin","Ciprofloxacin",31.7,30.4,32.3,34.5),
  r("tigecycline","Tigecycline",100,100,100,100)], "notes": []},
 {"orgs": ["mrsa"], "table": "6.2", "sample": "All samples except urine and faeces (MRSA)", "axis": "setting", "n": None, "rows": [
  r("vancomycin","Vancomycin",100,100,100,100), r("teicoplanin","Teicoplanin",100,100,100,100),
  r("linezolid","Linezolid",93.7,93.4,94.2,92), r("tetracycline","Tetracycline",88.5,88.8,88.4,87.4),
  r("co-trimoxazole","Co-trimoxazole",75.4,76.8,75.5,69), r("clindamycin","Clindamycin",74,77,72.5,68.8),
  r("erythromycin","Erythromycin",26.1,26.3,26.8,21), r("ciprofloxacin","Ciprofloxacin",13.3,13,13.7,12.5),
  r("tigecycline","Tigecycline",100,100,100,100)], "notes": []},
 {"orgs": ["enterococcus-faecalis"], "table": "6.14", "sample": "All samples", "axis": "setting", "n": [3217, 1060, 1809, 348], "rows": [
  r("ampicillin","Ampicillin",67.7,71.2,66.3,63.1), r("vancomycin","Vancomycin",92.9,93.3,93.1,90.3),
  r("teicoplanin","Teicoplanin",92.7,92.7,93.2,89.7), r("gentamicin","Gentamicin (high-level)",55.3,60.4,54.2,47.2),
  r("ciprofloxacin","Ciprofloxacin",18.5,20.3,16.5,22.9), r("nitrofurantoin","Nitrofurantoin",79.9,83.3,78.2,70.1),
  r("linezolid","Linezolid",97.2,97.4,97.2,96.2)], "notes": ["High-level gentamicin decides whether gentamicin can be added for synergy."]},
 {"orgs": ["enterococcus-faecium"], "table": "6.14", "sample": "All samples", "axis": "setting", "n": [3128, 510, 1929, 689], "rows": [
  r("ampicillin","Ampicillin",20.8,29.8,20.2,14.8), r("vancomycin","Vancomycin",71.1,77.9,74.1,57.1),
  r("teicoplanin","Teicoplanin",71.3,77,74.9,56.7), r("gentamicin","Gentamicin (high-level)",38,47.4,38,31.5),
  r("ciprofloxacin","Ciprofloxacin",6.9,9.9,6.2,4.7), r("nitrofurantoin","Nitrofurantoin",30.3,44.7,26.8,21.6),
  r("linezolid","Linezolid",91.8,94.7,93.4,84.8)], "notes": ["High-level gentamicin decides whether gentamicin can be added for synergy."]},
 {"orgs": ["pseudomonas-aeruginosa"], "table": "3.3", "sample": "All samples, 2025", "axis": "total", "n": [13835], "rows": [
  r("piperacillin-tazobactam","Piperacillin-tazobactam",68.2), r("cefepime","Cefepime",67.9), r("ceftazidime","Ceftazidime",67.1),
  r("imipenem-cilastatin","Imipenem",64.1), r("meropenem","Meropenem",67.9), r("colistin","Colistin",97.5),
  r("amikacin","Amikacin",72.7), r("gentamicin","Gentamicin",70.6), r("tobramycin","Tobramycin",72.1),
  r("ciprofloxacin","Ciprofloxacin",56.6), r("levofloxacin","Levofloxacin",56.8)], "notes": [COL]},
 {"orgs": ["acinetobacter-baumannii"], "table": "3.6", "sample": "All samples except faeces, 2025", "axis": "total", "n": [10714], "rows": [
  r("piperacillin-tazobactam","Piperacillin-tazobactam",13.6), r("cefepime","Cefepime",11.8), r("ceftazidime","Ceftazidime",11.7),
  r("imipenem-cilastatin","Imipenem",11.3), r("meropenem","Meropenem",12.8), r("colistin","Colistin",98.5),
  r("amikacin","Amikacin",15.7), r("minocycline","Minocycline",57.4), r("levofloxacin","Levofloxacin",15.0)], "notes": [COL]},
 {"orgs": ["salmonella-typhi"], "table": "4.2", "sample": "Blood", "axis": "region", "n": [1055, 704, 239, 85, 21, 6], "rows": [
  r("ceftriaxone","Ceftriaxone",96.6,98.4,96.7,83.3,N,N), r("azithromycin","Azithromycin",99.4,99.7,98.7,100,N,N),
  r("cefixime","Cefixime",95.3,97.7,89.6,N,N,N), r("ampicillin","Ampicillin",93.6,95.2,94.1,78,N,N),
  r("chloramphenicol","Chloramphenicol",96.4,97.7,95.9,87,N,N), r("co-trimoxazole","Co-trimoxazole",97.1,98,97.1,89.9,N,N),
  r("levofloxacin","Levofloxacin",0,0,N,N,N,N), r("ciprofloxacin","Ciprofloxacin",2,0.3,6.2,4.7,N,N)],
  "notes": ["A blank means fewer than 30 isolates, so the report gives no %."]},
]
out = {"source": "amrsn-2025", "entries": E}
p = pathlib.Path(__file__).resolve().parents[2] / "data" / "amrsn-2025.json"
p.write_text(json.dumps(out, indent=2, ensure_ascii=False) + "\n")
print("wrote", p, len(E))
