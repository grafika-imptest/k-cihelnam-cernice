# Prodejní listy K Cihelnám (PDF, projectstudio8, 10. 12. 2026) -> content/units.json + média.
#   python -I scripts/prepare/kc_sheets.py <složka s rozbaleným prodejni_listy_2026-12.zip>
# Výstup:
#   content/units.json                      70 bytů (plochy, místnosti, příslušenství, vchod)
#   public/media/plans/kc-BDx-NN.webp       výřez půdorysu z 1. strany
#   public/media/plans-thumb/kc-BDx-NN.webp náhled půdorysu
#   public/media/sheets/kc-BDx-NN-1|2.webp  náhled obou stran prodejního listu
#   public/docs/units/kc-BDx-NN.pdf         kopie prodejního listu
import json, os, re, shutil, sys, glob, datetime
import pymupdf

SRC = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
OUT = {k: os.path.join(ROOT, 'public', v) for k, v in {
    'plan': 'media/plans', 'thumb': 'media/plans-thumb', 'sheet': 'media/sheets', 'pdf': 'docs/units'}.items()}
for d in OUT.values(): os.makedirs(d, exist_ok=True)

num = lambda s: float(s.replace(',', '.').replace('m2', '').strip())

def entrance(b, n, floor):
    """Vchod dle 'Soupis bytových jednotek' 10. 12. 2026 (čísla vstupů 1–6 dle schématu areálu)."""
    base = {'BD1': 1, 'BD2': 3, 'BD3': 5}[b]
    if b == 'BD2' and floor == '3.NP':
        return base + (0 if n <= 19 else 1)
    idx = (n - 1) % 8
    return base + (0 if idx < 4 else 1)

def lines(page):
    out = []
    for blk in page.get_text('dict')['blocks']:
        for l in blk.get('lines', []):
            t = ''.join(s['text'] for s in l['spans']).strip()
            if t: out.append((l['bbox'][0], l['bbox'][1], t))
    return out

def rows(ls, x0, y0, y1):
    """Řádky tabulky v pravém sloupci: popisek (x<450) + hodnota (x>=500) na stejné výšce."""
    labels = [(y, t) for x, y, t in ls if x0 <= x < 450 and y0 < y < y1]
    vals = [(y, t) for x, y, t in ls if x >= 500 and y0 < y < y1 and re.match(r'^\d', t)]
    res = []
    for y, t in sorted(labels):
        v = [vt for vy, vt in vals if abs(vy - y) < 4]
        res.append((t, num(v[0]) if v else None))
    return res

units = []
for f in sorted(glob.glob(os.path.join(SRC, 'BD*', '*.pdf'))):
    d = pymupdf.open(f)
    p = d[0]
    ls = lines(p)
    title = next(t for x, y, t in ls if t.startswith('BYT č.'))
    m = re.match(r'BYT č\.\s*(\d+)\s*/\s*(\S+)\s*/\s*([\d,]+)\s*m2\s*/\s*BYTOVÝ DŮM\s*(\d)\s*/\s*(\d\.NP)?', title)
    n, layout, area, bnum = int(m.group(1)), m.group(2).replace('KK', 'kk'), num(m.group(3)), m.group(4)
    floor = m.group(5)
    derived = f'{(n - 1) // 8 + 1}.NP'  # číslování dle soupisu: 8 bytů na podlaží (BD2 3.NP: 17–22)
    if floor and floor != derived:
        raise SystemExit(f'{f}: podlaží {floor} ≠ odvozené {derived}')
    floor = floor or derived
    b = f'BD{bnum}'
    y_pl = next(y for x, y, t in ls if t.startswith('p l o c h y'))
    y_pr = next(y for x, y, t in ls if t.startswith('p ř í s l u š'))
    y_end = next(y for x, y, t in ls if t.startswith('Celková plocha bytu'))
    tab = rows(ls, 380, y_pl + 5, y_pr - 5)
    rooms, areas = [], {'floor': area}
    for t, v in tab:
        if t == 'CELKEM MÍSTNOSTI': areas['rooms'] = v
        elif t == 'SVISLÉ KONSTRUKCE': areas['structures'] = v
        elif t == 'CELKOVÁ PLOCHA': areas['total'] = v
        else: rooms.append({'name': t, 'area': v})
    acc = rows(ls, 380, y_pr + 5, y_end - 5)
    cellar, parking, outdoor = None, None, []
    for t, v in acc:
        mm = re.match(r'SKLEPNÍ KÓJE č\.\s*([\d.]+)', t)
        if mm: cellar = {'no': mm.group(1), 'area': v}; continue
        mm = re.match(r'GARÁŽOVÉ STÁNÍ č\.\s*(.+)', t)
        if mm: parking = {'no': mm.group(1).strip()}; continue
        outdoor.append({'name': t, 'area': v})
    loggia = sum(o['area'] or 0 for o in outdoor if o['name'].startswith('LODŽIE'))
    terrace = sum(o['area'] or 0 for o in outdoor if o['name'].startswith('TERASA'))
    garden = sum(o['area'] or 0 for o in outdoor if 'ZAHRAD' in o['name'])
    areas.update({'loggia': round(loggia, 1) or None, 'terrace': round(terrace, 1) or None, 'garden': round(garden, 1) or None})
    verify = []
    if areas.get('total') and abs(areas['total'] - area) > 0.05:
        verify.append(f'Celková plocha v tabulce ({areas["total"]}) neodpovídá titulku listu ({area}).')
    if areas.get('rooms') and areas.get('structures') and abs(areas['rooms'] + areas['structures'] - area) > 0.15:
        verify.append('Součet místností a svislých konstrukcí neodpovídá celkové ploše.')
    if floor == '1.NP' and not garden:
        verify.append('Marketingový podklad uvádí u bytů v 1. NP vlastní oplocenou zahradu – prodejní list uvádí jen terasu, plocha zahrady chybí.')
    slug = f'{b.lower()}-byt-{n:02d}'
    key = f'kc-{b}-{n:02d}'
    # --- média
    z = pymupdf.Matrix(2.4, 2.4)
    p.get_pixmap(matrix=z, clip=pymupdf.Rect(20, 133, 372, 660)).pil_save(os.path.join(OUT['plan'], key + '.webp'), quality=82)
    th = p.get_pixmap(matrix=pymupdf.Matrix(0.8, 0.8), clip=pymupdf.Rect(20, 133, 372, 660))
    th.pil_save(os.path.join(OUT['thumb'], key + '.webp'), quality=70)
    for i, pg in enumerate(d):
        pg.get_pixmap(matrix=pymupdf.Matrix(1.6, 1.6)).pil_save(os.path.join(OUT['sheet'], f'{key}-{i + 1}.webp'), quality=78)
    shutil.copyfile(f, os.path.join(OUT['pdf'], key + '.pdf'))
    ent = entrance(b, n, floor)
    units.append({
        'id': f'{b}-{n:02d}', 'slug': slug, 'type': 'byt', 'building': b, 'number': n,
        'label': f'Byt č. {n:02d}', 'code': f'{b}-{n:02d}', 'layout': layout, 'floor': floor,
        'floorOrder': int(floor[0]), 'entrance': ent, 'orientation': None,
        'status': 'pripravujeme', 'price': None,
        'areas': areas, 'outdoor': outdoor, 'cellar': cellar, 'parking': parking,
        'rooms': rooms,
        'media': {'plan': f'media/plans/{key}.webp', 'sheet': f'media/sheets/{key}-1.webp',
                  'sheet2': f'media/sheets/{key}-2.webp', 'sheetPdf': f'docs/units/{key}.pdf'},
        'verify': verify,
    })
    print(b, n, layout, area, floor, 'vchod', ent, outdoor, cellar, parking)

units.sort(key=lambda u: (u['building'], u['number']))
json.dump({'_meta': {
    'source': 'Prodejní listy projectstudio8, 10. 12. 2026 (prodejni_listy_2026-12.zip) + Soupis bytových jednotek 10. 12. 2026',
    'generated': datetime.date.today().isoformat(),
    'priceNote': 'Ceny budou doplněny po předání ceníku klientem (nejdříve 5/2027). Stav prodeje: prodej zatím nebyl zahájen.',
}, 'units': units}, open(os.path.join(ROOT, 'content', 'units.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(units), 'units')
