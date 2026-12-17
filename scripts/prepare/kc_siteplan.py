# Schéma areálu ze „Soupis bytových jednotek 10. 12. 2026“ (vektor PDF) -> content/siteplan.json
#   python -I scripts/prepare/kc_siteplan.py "<cesta k soupis...pdf>"
import json, os, sys
import pymupdf
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
p = pymupdf.open(sys.argv[1])[0]
CLIP = pymupdf.Rect(40, 425, 365, 740)          # výřez pro nabídku
WIDE = pymupdf.Rect(28, 436, 402, 752)          # celé okolí, které PDF obsahuje (homepage, plán přes celou sekci)
ENT_FILL = {(0.87, 0.75, 0.77): 6, (0.86, 0.91, 0.96): 5, (0.86, 0.86, 0.75): 4, (1.0, 0.96, 0.84): 3, (0.95, 0.84, 0.77): 1, (0.94, 0.82, 0.87): 2}
BUILDING = {1: 'BD1', 2: 'BD1', 3: 'BD2', 4: 'BD2', 5: 'BD3', 6: 'BD3'}
f = lambda v: round(v, 1)
def path(items):
    out, cur = [], None
    for it in items:
        if it[0] == 'l':
            a, b = it[1], it[2]
            if cur is None or abs(cur.x - a.x) > .01 or abs(cur.y - a.y) > .01: out.append(f'M{f(a.x)} {f(a.y)}')
            out.append(f'L{f(b.x)} {f(b.y)}'); cur = b
        elif it[0] == 'c':
            a, c1, c2, b = it[1:5]
            if cur is None or abs(cur.x - a.x) > .01 or abs(cur.y - a.y) > .01: out.append(f'M{f(a.x)} {f(a.y)}')
            out.append(f'C{f(c1.x)} {f(c1.y)} {f(c2.x)} {f(c2.y)} {f(b.x)} {f(b.y)}'); cur = b
        elif it[0] == 're':
            r = it[1]; out.append(f'M{f(r.x0)} {f(r.y0)}H{f(r.x1)}V{f(r.y1)}H{f(r.x0)}Z'); cur = None
        elif it[0] == 'qu':
            q = it[1]; out.append(f'M{f(q.ul.x)} {f(q.ul.y)}L{f(q.ur.x)} {f(q.ur.y)}L{f(q.lr.x)} {f(q.lr.y)}L{f(q.ll.x)} {f(q.ll.y)}Z'); cur = None
    if out and out[0].startswith('M') and cur is not None: pass
    return ''.join(out)
col = lambda c: None if c is None else '#%02x%02x%02x' % tuple(int(round(v * 255)) for v in c)
base, ents = [], {}
for g in p.get_drawings():
    r = g['rect']
    if not r.intersects(WIDE) or r.y0 < 420 or r.y1 > 752 or r.x0 > 376: continue  # bez měřítka a bloku kontaktů
    d = path(g['items'])
    if not d: continue
    fill = tuple(round(x, 2) for x in g['fill']) if g.get('fill') else None
    if fill in ENT_FILL:
        n = ENT_FILL[fill]
        ents[n] = {'id': f'V{n}', 'entrance': n, 'building': BUILDING[n], 'd': d + 'Z', 'bbox': [f(r.x0), f(r.y0), f(r.x1), f(r.y1)]}
        continue
    if fill == (0.27, 0.67, 1.0): continue  # modrý obrys/výplň vchodu – kreslíme sami
    if fill is None and g.get('color') and tuple(round(x, 2) for x in g['color']) == (0.27, 0.67, 1.0): continue
    base.append({'d': d, 'fill': col(g.get('fill')), 'stroke': col(g.get('color')), 'w': f(g.get('width') or 0) if g.get('color') else 0, 'closed': bool(g.get('closePath'))})
# sloučit cesty se stejným stylem (menší SVG)
merged = {}
for b in base:
    k = (b['fill'], b['stroke'], b['w'])
    merged.setdefault(k, []).append(b['d'] + ('Z' if b['closed'] else ''))
base = [{'fill': k[0], 'stroke': k[1], 'w': k[2], 'd': ''.join(v)} for k, v in merged.items()]
labels = []
for b in p.get_text('dict')['blocks']:
    for l in b.get('lines', []):
        t = ''.join(s['text'] for s in l['spans']).strip()
        x0, y0, x1, y1 = l['bbox']
        if y0 < 420 or y0 > 750 or x0 > 376 or len(t) < 3: continue
        dx, dy = l['dir']
        import math
        ang = round(math.degrees(math.atan2(dy, dx)))
        o = l['spans'][0]['origin']
        labels.append({'text': t.replace('◀', '').replace('▶', '').strip(), 'x': f(o[0]), 'y': f(o[1]), 'rotate': ang})
json.dump({'_meta': {'source': 'Soupis bytových jednotek / schéma areálu, projectstudio8, 10. 12. 2026 (vektor PDF, překresleno 1:1)', 'note': 'Schematické, není to katastrální situace. Polygony = 6 samostatných vstupů.'},
           'viewBox': [CLIP.x0, CLIP.y0, CLIP.width, CLIP.height], 'viewBoxWide': [WIDE.x0, WIDE.y0, WIDE.width, WIDE.height], 'base': base, 'entrances': [ents[k] for k in sorted(ents)], 'labels': labels},
          open(os.path.join(ROOT, 'content', 'siteplan.json'), 'w', encoding='utf8'), ensure_ascii=False)
print(len(base), 'base paths;', sorted(ents), 'entrances;', [l['text'] for l in labels])
