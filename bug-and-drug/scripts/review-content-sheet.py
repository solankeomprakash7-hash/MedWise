"""Build REVIEW-CONTENT.xlsx: one Excel workbook for the guide/specialists to check everything
that has not been specialist-reviewed yet (quizzes, drug doses and notes, cases, pairings,
Build-a-Regimen syndromes, flashcards, daily challenges, and a lesson checklist).

Each sheet has a Decision dropdown (OK / CHANGE), a Correction column and a Comment column.
A hidden "key" column holds the item id so the returned sheet can be imported back.

Run:  python3 scripts/review-content-sheet.py
"""
import glob
import json
import os
from datetime import date

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'REVIEW-CONTENT.xlsx')


def load(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return json.load(f)


SOURCES = {s['id']: s['short'] for s in load('data/sources.json')}
DRUGS = {d['id']: d for d in load('data/drugs.json')}
ORGS = {o['id']: o for o in load('data/organisms.json')}
CLASSES = {c['id']: c.get('name', c['id']) for c in load('data/drug-classes.json')}
MODULES = sorted((m for m in (load(f) for f in glob.glob(os.path.join(ROOT, 'content/modules/*.json'))) if m.get('visibility') == 'live'), key=lambda m: m['number'])
LESSON_TITLE = {(m['id'], l['slug']): l['title'] for m in MODULES for l in m['lessons']}
MODULE_TITLE = {m['id']: f"{m['number']}. {m['title']}" for m in MODULES}


def src(x):
    ids = x if isinstance(x, list) else [x] if x else []
    return '; '.join(SOURCES.get(i, i) for i in ids)


def dname(i):
    return DRUGS[i]['name'] if i in DRUGS else i


def oname(i):
    o = ORGS.get(i)
    return (o.get('short') or o.get('name')) if o else i


def lines(xs):
    return '\n'.join(f'• {x}' for x in xs) if xs else '—'


# ---------- styling ----------
INK = '121315'
HEAD = PatternFill('solid', fgColor='121315')
REVIEW_HEAD = PatternFill('solid', fgColor='E2A23A')
REVIEW_CELL = PatternFill('solid', fgColor='FFF6E3')
BAND = PatternFill('solid', fgColor='F6F2E8')
THIN = Side(style='thin', color='D9D2C3')
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
WRAP = Alignment(wrap_text=True, vertical='top')
REVIEW_COLS = [('Decision', 13), ('Correction (if CHANGE)', 40), ('Comment', 30)]

wb = Workbook()


def sheet(title, cols, rows, band_key=None, note=None):
    """cols: list of (header, width). rows: list of dicts with 'key' and 'cells' (values for cols)."""
    ws = wb.create_sheet(title)
    allcols = [('key', 10)] + cols + REVIEW_COLS
    r0 = 1
    if note:
        ws.cell(row=1, column=2, value=note).font = Font(italic=True, color='555555', size=10)
        ws.merge_cells(start_row=1, start_column=2, end_row=1, end_column=len(allcols))
        ws.row_dimensions[1].height = 30
        ws.cell(row=1, column=2).alignment = WRAP
        r0 = 2
    for c, (h, w) in enumerate(allcols, start=1):
        cell = ws.cell(row=r0, column=c, value=h)
        review = c > len(allcols) - len(REVIEW_COLS)
        cell.fill = REVIEW_HEAD if review else HEAD
        cell.font = Font(bold=True, color=INK if review else 'FFFFFF')
        cell.alignment = Alignment(wrap_text=True, vertical='center')
        cell.border = BORDER
        ws.column_dimensions[get_column_letter(c)].width = w
    ws.column_dimensions['A'].hidden = True
    ws.row_dimensions[r0].height = 32
    prev, shade = None, False
    for i, row in enumerate(rows, start=r0 + 1):
        if band_key:
            k = row.get(band_key)
            if k != prev:
                shade, prev = not shade, k
        vals = [row['key']] + row['cells'] + ['', '', '']
        for c, v in enumerate(vals, start=1):
            cell = ws.cell(row=i, column=c, value=v)
            cell.alignment = WRAP
            cell.border = BORDER
            if c > len(allcols) - len(REVIEW_COLS):
                cell.fill = REVIEW_CELL
            elif shade and band_key:
                cell.fill = BAND
    last = r0 + len(rows)
    dcol = get_column_letter(len(allcols) - 2)
    dv = DataValidation(type='list', formula1='"OK,CHANGE"', allow_blank=True,
                        promptTitle='Decision', prompt='Choose OK if correct, CHANGE if it needs a fix (write the fix in the next column).',
                        showInputMessage=True)
    ws.add_data_validation(dv)
    dv.add(f'{dcol}{r0 + 1}:{dcol}{last}')
    rng = f'{get_column_letter(2)}{r0 + 1}:{get_column_letter(len(allcols))}{last}'
    ws.conditional_formatting.add(rng, FormulaRule(formula=[f'${dcol}{r0 + 1}="OK"'], fill=PatternFill('solid', fgColor='DCEFD8')))
    ws.conditional_formatting.add(rng, FormulaRule(formula=[f'${dcol}{r0 + 1}="CHANGE"'], fill=PatternFill('solid', fgColor='F7D6D2')))
    ws.freeze_panes = ws.cell(row=r0 + 1, column=3)
    ws.auto_filter.ref = f'B{r0}:{get_column_letter(len(allcols))}{last}'
    ws.page_setup.orientation = 'landscape'
    ws.page_setup.fitToWidth = 1
    ws.page_setup.fitToHeight = 0
    ws.sheet_properties.pageSetUpPr.fitToPage = True
    ws.print_title_rows = f'{r0}:{r0}'
    return ws, dcol, r0 + 1, last


def question_cells(q):
    letters = {o['id']: o['id'].upper() for o in q['options']}
    opts = '\n'.join(f"{'✓ ' if o['id'] == q['answer'] else '   '}{letters[o['id']]}. {o['text']}" for o in q['options'])
    correct = next(o for o in q['options'] if o['id'] == q['answer'])
    why = '\n'.join(f"{letters.get(k, k.upper())}: {v}" for k, v in (q.get('why_not') or {}).items())
    return opts, f"{letters[correct['id']]}. {correct['text']}", q['explanation'], why or '—'


summary = []  # (sheet title, what it covers, decision col, first, last)

# ---------- Quiz questions ----------
rows = []
for f in sorted(glob.glob(os.path.join(ROOT, 'data/quizzes/*.json'))):
    qz = json.load(open(f, encoding='utf-8'))
    mod = qz['module']
    order = [m['id'] for m in MODULES].index(mod) if mod in [m['id'] for m in MODULES] else 99
    for n, q in enumerate(qz['questions'], 1):
        opts, correct, expl, why = question_cells(q)
        rows.append({'band': qz['lesson'], 'sort': (order, qz['lesson'], n), 'key': f"quiz:{qz['id']}:{q['id']}", 'cells': [
            MODULE_TITLE.get(mod, mod), LESSON_TITLE.get((mod, qz['lesson']), qz['lesson']), n, q['stem'], opts, correct, expl, why, q.get('level', ''), src(q.get('source'))]})
rows.sort(key=lambda r: r['sort'])
ws = sheet('Quiz questions', [('Module', 18), ('Lesson', 22), ('Q', 4), ('Question', 42), ('Options (✓ = marked correct)', 44), ('Correct answer', 26), ('Explanation', 44), ('Why the others are wrong', 40), ('Level', 11), ('Source', 16)],
           rows, band_key='band', note='One row per quiz question, grouped by lesson. Check that the ✓ answer is right, the explanation is correct, and the other options are clearly wrong.')
summary.append(('Quiz questions', f'{len(rows)} questions at the end of the 84 lessons', *ws[1:]))

# ---------- Drug doses and notes ----------
rows = []
for d in sorted(DRUGS.values(), key=lambda d: (CLASSES.get(d['class'], d['class']), d['name'])):
    doses = '\n'.join(f"• {x['setting']}: {x['dose']}" for x in d.get('doses', [])) or '—'
    rows.append({'band': d['class'], 'key': f"drug:{d['id']}", 'cells': [
        d['name'], CLASSES.get(d['class'], d['class']), d['aware'], ', '.join(d.get('routes', [])), doses, d.get('renal_adjustment') or '—',
        lines(d.get('toxicities')), lines(d.get('interactions')), lines(d.get('quirks')), lines(d.get('india_notes')), src(d.get('dose_source')), src(d.get('sources'))]})
ws = sheet('Drug doses & notes', [('Drug', 20), ('Class', 18), ('AWaRe', 9), ('Routes', 10), ('Usual adult doses', 44), ('Kidney adjustment', 30), ('Key toxicities', 34), ('Interactions', 28), ('Quirks and traps', 38), ('India notes', 32), ('Dose source', 12), ('Other sources', 16)],
           rows, band_key='band', note='One row per drug, as shown on its drug page. The coverage ratings are already approved; this sheet is only the doses, AWaRe group and the notes.')
summary.append(('Drug doses & notes', f'{len(rows)} drug pages: doses, kidney adjustment, toxicities, traps, India notes', *ws[1:]))

# ---------- Cases ----------
rows = []
for f in sorted(glob.glob(os.path.join(ROOT, 'data/cases/*.json'))):
    c = json.load(open(f, encoding='utf-8'))
    rows.append({'band': c['id'], 'key': f"case:{c['id']}:patient", 'cells': [c['title'], 'Patient', c['patient'], '', '', '', '']})
    for st in c['steps']:
        for ch in st['choices']:
            rows.append({'band': c['id'], 'key': f"case:{c['id']}:{st['day']}:{ch['id']}", 'cells': [
                c['title'], st['title'], f"{st.get('situation', '')}\n\nQ: {st['question']}".strip(),
                f"{ch['id'].upper()}. {ch['label']}", '✓ BEST' if ch.get('ideal') else '', ch['feedback'],
                ', '.join(f"{k} {v}" for k, v in ch.get('scores', {}).items())]})
    rows.append({'band': c['id'], 'key': f"case:{c['id']}:debrief", 'cells': [c['title'], 'Debrief (ideal path)', c['debrief'] if isinstance(c['debrief'], str) else json.dumps(c['debrief']), '', '', src(c.get('sources')), '']})
ws = sheet('Cases', [('Case', 20), ('Step', 16), ('Situation and question', 46), ('Choice', 40), ('Best?', 9), ('Feedback shown', 48), ('Scores (0–100, higher = more)', 26)],
           rows, band_key='band', note='The 6 patient cases, one row per answer choice. Check the ✓ BEST choice is right and the feedback is correct. Scores: outcome is good when high; spectrum, collateral, cost and toxicity are bad when high.')
summary.append(('Cases', f'{sum(1 for r in rows if ":patient" not in r["key"] and ":debrief" not in r["key"])} answer choices in the 6 cases, plus each debrief', *ws[1:]))

# ---------- Drug pairings ----------
rows = [{'key': f"pair:{p['id']}", 'cells': [' + '.join(dname(x) for x in p['drugs']), p['verdict'], p['title'], p['note'], src(p.get('source'))]} for p in load('data/redundancy-pearls.json')]
ws = sheet('Drug pairings', [('Pair', 36), ('Verdict', 12), ('Title', 26), ('Note shown', 70), ('Source', 16)], rows,
           note='The notes shown when two drugs are compared on the matrix (Redundancy Detector).')
summary.append(('Drug pairings', f'{len(rows)} comparison notes', *ws[1:]))

# ---------- Build-a-Regimen ----------
rows = []
for s in load('data/syndromes.json'):
    must = ', '.join(oname(o['id']) for o in s['organisms'] if o['need'] == 'must')
    cons = ', '.join(oname(o['id']) for o in s['organisms'] if o['need'] != 'must')
    rows.append({'key': f"syndrome:{s['id']}", 'cells': [s['name'], s['setting'], must, cons or '—', ' + '.join(dname(x) for x in s.get('example', [])), s.get('note', ''), src(s.get('source'))]})
ws = sheet('Build-a-Regimen', [('Syndrome', 26), ('Setting', 30), ('Must cover', 36), ('Consider covering', 30), ('Example regimen', 26), ('Teaching note', 50), ('Source', 16)], rows,
           note='The syndromes in the Build-a-Regimen tool: which organisms a regimen must cover, and the example answer.')
summary.append(('Build-a-Regimen', f'{len(rows)} syndromes', *ws[1:]))

# ---------- Flashcards and daily challenge ----------
rows = [{'band': 'f', 'key': f"flash:{x['id']}", 'cells': ['Flashcard', x['front'], x['back'], '', src(x.get('source'))]} for x in load('data/flashcards.json')]
for ch in load('data/challenges.json'):
    q = ch['question']
    opts, correct, expl, why = question_cells(q)
    rows.append({'band': 'c', 'key': f"challenge:{ch['id']}", 'cells': ['Daily challenge', q['stem'] + '\n\n' + opts, correct, expl + ('\n\n' + why if why != '—' else ''), src(q.get('source'))]})
ws = sheet('Flashcards & daily', [('Type', 14), ('Front / question', 50), ('Back / answer', 40), ('Explanation', 50), ('Source', 16)], rows, band_key='band')
summary.append(('Flashcards & daily', f'{len(rows)} flashcards and daily challenge questions', *ws[1:]))

# ---------- Lessons checklist ----------
rows = []
for m in MODULES:
    for n, l in enumerate(m['lessons'], 1):
        rows.append({'band': m['id'], 'key': f"lesson:{m['id']}:{l['slug']}", 'cells': [MODULE_TITLE[m['id']], n, l['title'], l.get('subtitle') or '', l.get('minutes', '')]})
ws = sheet('Lessons (read online)', [('Module', 30), ('#', 4), ('Lesson', 36), ('About', 46), ('Minutes', 9)], rows, band_key='band',
           note='Lessons are long, so read them on the preview link (Learn tab) and use this list to mark each one. Write the sentence to fix and the correction.')
summary.append(('Lessons (read online)', f'{len(rows)} lessons, read on the preview link', *ws[1:]))

# ---------- Start here ----------
ws = wb['Sheet']
ws.title = 'Start here'
ws.sheet_properties.tabColor = 'E2A23A'
ws.column_dimensions['A'].width = 3
ws.column_dimensions['B'].width = 28
ws.column_dimensions['C'].width = 56
for col in 'DEF':
    ws.column_dimensions[col].width = 12
ws['B2'] = 'MedWise Bug & Drug: content review'
ws['B2'].font = Font(bold=True, size=18)
ws['B3'] = f'Made on {date.today().strftime("%d %b %Y")}. The Spectrum Matrix ratings are already approved; this workbook covers everything else.'
ws['B3'].font = Font(italic=True, color='555555')
ws.merge_cells('B3:F3')
ws['B3'].alignment = WRAP
ws.row_dimensions[3].height = 30
steps = [
    'How to review',
    '1. Open each tab at the bottom (Quiz questions, Drug doses & notes, Cases, …).',
    '2. Read a row. In the yellow Decision column, pick OK or CHANGE from the dropdown.',
    '3. If CHANGE, write the corrected text in "Correction". Use "Comment" for anything else.',
    '4. The row turns green for OK and red for CHANGE, so you can see what is left.',
    '5. You can sort or filter with the arrows in the header row. Please do not delete rows or columns.',
    '6. Save the file and send it back. It can be filled in by more than one person, one after another.',
]
for i, s in enumerate(steps, start=5):
    ws.cell(row=i, column=2, value=s).font = Font(bold=(i == 5), size=12 if i == 5 else 11)
    ws.merge_cells(start_row=i, start_column=2, end_row=i, end_column=6)
r = 5 + len(steps) + 1
for c, h in enumerate(['Tab', 'What it covers', 'Rows', 'Done', 'To change'], start=2):
    cell = ws.cell(row=r, column=c, value=h)
    cell.font = Font(bold=True, color='FFFFFF')
    cell.fill = HEAD
for i, (title, what, dcol, first, last) in enumerate(summary, start=r + 1):
    ref = f"'{title}'!{dcol}{first}:{dcol}{last}"
    ws.cell(row=i, column=2, value=title).font = Font(bold=True)
    ws.cell(row=i, column=3, value=what).alignment = WRAP
    ws.cell(row=i, column=4, value=last - first + 1)
    ws.cell(row=i, column=5, value=f'=COUNTA({ref})')
    ws.cell(row=i, column=6, value=f'=COUNTIF({ref},"CHANGE")')
    for c in range(2, 7):
        ws.cell(row=i, column=c).border = BORDER
end = r + len(summary)
ws.cell(row=end + 1, column=2, value='Total').font = Font(bold=True)
for c in 'DEF':
    ws[f'{c}{end + 1}'] = f'=SUM({c}{r + 1}:{c}{end})'
    ws[f'{c}{end + 1}'].font = Font(bold=True)
ws.cell(row=end + 3, column=2, value='Reviewer name(s):').font = Font(bold=True)
ws.cell(row=end + 4, column=2, value='Date finished:').font = Font(bold=True)
for rr in (end + 3, end + 4):
    ws.cell(row=rr, column=3).fill = REVIEW_CELL
    ws.cell(row=rr, column=3).border = BORDER
ws.cell(row=end + 6, column=2, value='For education only. Follow your local antibiogram, hospital policy and treating consultant.').font = Font(italic=True, color='777777', size=9)

wb.move_sheet('Start here', offset=-len(wb.sheetnames) + 1)
wb.active = 0
wb.save(OUT)
print('wrote', OUT)
for s in summary:
    print(f'  {s[0]}: {s[4] - s[3] + 1} rows')
