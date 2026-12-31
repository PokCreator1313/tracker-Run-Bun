"""Extrait les données de référence (pas la run de l'auteur) du sheet exporté en .xlsx vers app/data.js."""
import openpyxl, sys, json, html, re
from openpyxl.utils import get_column_letter as L
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
out = {}
def v(ws, r, c):
    x = ws.cell(r, c).value
    if x is None: return ''
    if isinstance(x, float) and x.is_integer(): x = int(x)
    return x
ws = wb['Data']
splits, species = [], {}
cur = None; route = ''
for r in range(2, ws.max_row + 1):
    split, name = str(v(ws, r, 2)), str(v(ws, r, 4))
    if split.startswith('Header - '):
        route = name
    elif split and name:
        label = split.replace(' Split', '')
        if not splits or splits[-1]['name'] != label:
            cur = next((s for s in splits if s['name'] == label), None)
            if not cur: cur = {'name': label, 'trainers': []}; splits.append(cur)
        mons = [str(v(ws, r, c)) for c in range(6, 12) if str(v(ws, r, c)) not in ('', '-')]
        if mons: cur['trainers'].append({'name': name, 'route': route, 'mons': mons})
    p = str(v(ws, r, 16))
    if p: species.setdefault(p, {}).update(moves=str(v(ws, r, 17)), abilities=str(v(ws, r, 18)), evo=str(v(ws, r, 19)))
    for fam in [str(v(ws, r, 21))]:
        names = [n for n in fam.split('|') if n]
        for n in names: species.setdefault(n, {})['family'] = names
dex = wb['Pokédex']
for r in range(3, dex.max_row + 1):
    n = str(v(dex, r, 9))
    if n and n != '-':
        species.setdefault(n, {}).update(types=[t for t in (str(v(dex, r, 10)), str(v(dex, r, 11))) if t not in ('', '-')],
                                         sprite=str(v(dex, r, 4)))
out['splits'], out['species'] = splits, species
# lignes de l'onglet Pokémon : numéro, lieu, alias
pk = wb['Pokémon']
out['slots'] = [{'n': int(v(pk, r, 3)), 'loc': str(v(pk, r, 4)), 'aliases': [a for a in str(v(pk, r, 5)).split('|') if a]}
                for r in range(5, 82) if str(v(pk, r, 4)) and isinstance(v(pk, r, 3), int)]
et = wb['Encounter Tables']
enc = []
blocks = [('Land', 6, 17), ('Fishing', 19, 28), ('Surf', 30, 34), ('Rock Smash', 36, 40), ('Other', 42, 46)]
for c in range(6, et.max_column, 4):
    loc = str(v(et, 3, c))
    if not loc: continue
    m = {}
    for meth, a, b in blocks:
        rows = [{'pct': v(et, r, 4) if meth != 'Other' else '', 'lvl': str(v(et, r, c)), 'mon': str(v(et, r, c + 2))}
                for r in range(a, b + 1) if str(v(et, r, c + 2))]
        if rows: m[meth] = rows
    enc.append({'loc': loc, 'methods': m})
out['encounters'] = enc
def color(col):
    try:
        x = col.rgb
        return '#' + x[2:] if isinstance(x, str) and x[:2] != '00' else None
    except Exception: return None
def grid(name, maxc=None):
    ws = wb[name]; spans, skip = {}, set()
    for m in ws.merged_cells.ranges:
        spans[(m.min_row, m.min_col)] = (m.max_row - m.min_row + 1, m.max_col - m.min_col + 1)
        for r in range(m.min_row, m.max_row + 1):
            for c in range(m.min_col, m.max_col + 1):
                if (r, c) != (m.min_row, m.min_col): skip.add((r, c))
    mc = maxc or ws.max_column
    used = [r for r in range(1, ws.max_row + 1) if any(v(ws, r, c) != '' for c in range(1, mc + 1))]
    cols = max((c for r in used for c in range(1, mc + 1) if v(ws, r, c) != ''), default=1)
    h = ['<table class="grid">']
    for r in range(1, (used[-1] if used else 1) + 1):
        h.append('<tr>')
        for c in range(1, cols + 1):
            if (r, c) in skip: continue
            cell = ws.cell(r, c); rs, cs = spans.get((r, c), (1, 1)); st = []
            if cell.fill and cell.fill.fill_type == 'solid':
                bg = color(cell.fill.fgColor)
                if bg: st.append(f'background:{bg}')
            fg = color(cell.font.color) if cell.font and cell.font.color else None
            if fg: st.append(f'color:{fg}')
            elif st: st.append('color:#111')
            if cell.font and cell.font.bold: st.append('font-weight:700')
            x = v(ws, r, c)
            if isinstance(x, bool): x = f'<input type="checkbox" data-key="{html.escape(name)}!{r}">'
            else: x = html.escape(str(x)).replace('\n', '<br>')
            h.append(f'<td rowspan="{rs}" colspan="{cs}" style="{";".join(st)}">{x}</td>')
        h.append('</tr>')
    return ''.join(h) + '</table>'
out['grids'] = {'Candy / Scale': grid('CandyScale Tracker'), 'Items': grid('Items'), 'Moves': grid('Moves'),
                'Evolutions & movesets': grid('Evolutions, Trades & Movesets'), 'Misc': grid('Misc', 10)}
bo = wb['Box Overview']
out['boxMoves'] = [str(v(bo, r, 13)) for r in range(4, 60) if str(v(bo, r, 13))]
open('app/data.js', 'w').write('window.DATA=' + json.dumps(out, ensure_ascii=False) + ';')
print([(s['name'], len(s['trainers'])) for s in splits], len(species), len(out['slots']), len(enc), out['boxMoves'])
print({k: len(g) for k, g in out['grids'].items()})
