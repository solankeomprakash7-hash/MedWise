"""Write DRUG-DETAILS-REVIEW.xlsx: every new drug-page line, for a clinician to check."""
import json, pathlib
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.worksheet.datavalidation import DataValidation
root = pathlib.Path(__file__).resolve().parents[2]
drugs = json.loads((root / 'data/drugs.json').read_text())
classes = {c['id']: c['name'] for c in json.loads((root / 'data/drug-classes.json').read_text())}
wb = Workbook(); ws = wb.active; ws.title = 'Drug details'
head = ['#', 'Drug', 'Class', 'Section', 'What the app says', 'Correct? (Yes / No / Unsure)', 'Correction or comment']
ws.append(head)
rows = 0
def add(d, section, text):
    global rows; rows += 1
    ws.append([rows, d['name'], classes.get(d['class'], d['class']), section, text, '', ''])
for d in drugs:
    for x in d['doses']: add(d, 'Dose: ' + x['setting'], x['dose'])
    if d.get('renal_adjustment'): add(d, 'Kidney impairment', d['renal_adjustment'])
    if d.get('hepatic_adjustment'): add(d, 'Liver impairment', d['hepatic_adjustment'])
    for t in d.get('administration', []): add(d, 'How to give it', t)
    for t in d['toxicities']: add(d, 'Side effect', t)
    for t in d.get('monitoring', []): add(d, 'Look out for', t)
    for t in d['interactions']: add(d, 'Major interaction', t)
    for c in d.get('combos', []): add(d, {'synergy': 'Synergy', 'partner': 'Used together', 'avoid': 'Avoid combining'}[c['kind']], f"{c['with']}: {c['note']}")
    if d.get('pregnancy'): add(d, 'Pregnancy and breastfeeding', d['pregnancy'])
    if d.get('brands'): add(d, 'Brands in India', ', '.join(d['brands']))
    if d.get('brands_note'): add(d, 'Brands note', d['brands_note'])
widths = [6, 22, 18, 30, 70, 16, 40]
for i, w in enumerate(widths): ws.column_dimensions[chr(65 + i)].width = w
hdr = PatternFill('solid', fgColor='16181B'); brand = PatternFill('solid', fgColor='FFF3D6')
for c in ws[1]: c.font = Font(bold=True, color='FFFFFF'); c.fill = hdr; c.alignment = Alignment(wrap_text=True, vertical='center')
for r in ws.iter_rows(min_row=2):
    for c in r: c.alignment = Alignment(wrap_text=True, vertical='top')
    if r[3].value.startswith('Brand'):
        for c in r: c.fill = brand
ws.freeze_panes = 'C2'; ws.auto_filter.ref = f'A1:G{rows + 1}'
dv = DataValidation(type='list', formula1='"Yes,No,Unsure"', allow_blank=True); ws.add_data_validation(dv); dv.add(f'F2:F{rows + 1}')
info = wb.create_sheet('Read me')
for line in ['MedWise Bug & Drug: drug details for review', '',
             'Each row is one line shown on a drug page. Mark column F Yes / No / Unsure, and write the fix in column G.',
             'Doses are usual adult doses with normal kidney function unless the row says otherwise.',
             'Brand rows (shaded) list examples sold in India. Please flag any that are wrong, discontinued or misleading.',
             'Use the filter on column B or D to review one drug or one section at a time.',
             f'Rows: {rows}. Drugs: {len(drugs)}.']:
    info.append([line])
info.column_dimensions['A'].width = 110; info['A1'].font = Font(bold=True, size=14)
wb.save(root / 'DRUG-DETAILS-REVIEW.xlsx'); print('rows', rows)
