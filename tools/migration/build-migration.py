"""Build data/migration-v3.js for the "Migration v3" tab.

Sources (copied into tools/migration/sources):
  mapping-v2-rows-2026-12-03.json    188 legacy variables, October vs v3 targets, scoped overrides (from ~/Desktop/NDS/mapping-v2)
  tokens-{ftn,cp,psk}.css            NDS values per brand and theme, library of 31 Oct 2026 (from extension v3.44.0)
  {fortuna,casa,psk}-legacy.css      production Mooncake values per brand and theme (snapshot of the token parity audit, verified against the mapping table)
  DEV-FIXES.md, COVERAGE.md          from the handoff repo UDS-Colour-Migration-Handoff-v2
  ~/Desktop/NDS/03_12_2026_fortuna_uds_v2_fix_package/04_comparisons/*.png      copied to data/migration-v3/img
Usage: python3 tools/migration/build-migration.py
"""
import json, re, shutil, pathlib

HOME = pathlib.Path.home() / 'Desktop/NDS'
S = pathlib.Path(__file__).resolve().parent / 'sources'   # copies of the inputs, so the build is reproducible
OUT = pathlib.Path(__file__).resolve().parents[2] / 'data'
ROWS = json.load(open(S / 'mapping-v2-rows-2026-12-03.json'))
BRANDS = {'ftn': ('tokens-ftn.css', 'fortuna-legacy.css', 'fortuna'), 'cp': ('tokens-cp.css', 'casa-legacy.css', 'casa'), 'psk': ('tokens-psk.css', 'psk-legacy.css', 'psk')}

def blocks(css, pick):
    out = {'dark': {}, 'light': {}}
    for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
        th = pick(sel)
        if th:
            for k, v in re.findall(r'(--[\w-]+)\s*:\s*([^;]*)', body):
                out[th].setdefault(k, v.strip())
    return out

def val(raw, alpha=None):
    raw = (raw or '').strip()
    if raw == '':
        return {'css': None, 'hex': None, 'alpha': 1, 'text': '(empty)'}
    m = re.fullmatch(r'(\d+) (\d+) (\d+)', raw)
    if m:
        r, g, b = map(int, m.groups())
        h = '#%02X%02X%02X' % (r, g, b)
        a = alpha if alpha is not None else 1
        return {'css': f'rgba({r},{g},{b},{a})' if a < 1 else h, 'hex': h, 'alpha': a, 'text': h + (f' {round(a * 100)}%' if a < 1 else '')}
    m = re.fullmatch(r'#([0-9a-fA-F]{6})\s*@\s*(\d+)%', raw)   # table format: #FFFFFF @10%
    if m:
        h = '#' + m.group(1).upper(); a = int(m.group(2)) / 100
        r, g, b = (int(h[i:i + 2], 16) for i in (1, 3, 5))
        return {'css': f'rgba({r},{g},{b},{a})', 'hex': h, 'alpha': a, 'text': f'{h} {m.group(2)}%'}
    m = re.fullmatch(r'#([0-9a-fA-F]{6})', raw)
    if m:
        return {'css': '#' + m.group(1).upper(), 'hex': '#' + m.group(1).upper(), 'alpha': 1, 'text': '#' + m.group(1).upper()}
    m = re.fullmatch(r'#([0-9a-fA-F]{3})', raw)
    if m:
        h = '#' + ''.join(c * 2 for c in m.group(1)).upper()
        return {'css': h, 'hex': h, 'alpha': 1, 'text': h}
    m = re.fullmatch(r'rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,/]+([\d.]+))?\s*\)', raw)
    if m:
        r, g, b = map(int, m.groups()[:3]); a = float(m.group(4)) if m.group(4) else 1
        h = '#%02X%02X%02X' % (r, g, b)
        return {'css': raw, 'hex': h, 'alpha': a, 'text': h + (f' {round(a * 100)}%' if a < 1 else '')}
    if 'gradient' in raw:
        return {'css': raw, 'hex': None, 'alpha': 1, 'text': 'gradient'}
    return {'css': None, 'hex': None, 'alpha': 1, 'text': raw[:40]}

NDS, LEG = {}, {}
for b, (tok, leg, cls) in BRANDS.items():
    NDS[b] = blocks((S / tok).read_text(), lambda s: 'dark' if '.dark' in s else ('light' if '.light' in s else None))
    LEG[b] = blocks((S / leg).read_text(), lambda s, c=cls: ('dark' if 'theme-dark' in s else 'light') if f'.{c}.theme-' in s else None)

def nds_value(target, expr, b, th, legacy):
    t = (target or '').strip()
    if t.startswith('Keep production value'):
        return dict(legacy, note='pass-through')
    if 'gradient' in t.lower() or 'gradient' in (expr or ''):
        g = re.search(r'linear-gradient\(.*\)', expr or '')
        return {'css': g.group(0) if g else None, 'hex': None, 'alpha': 1, 'text': 'gradient'}
    m = re.match(r'color/([\w/-]+)(?: at (\d+)%)?', t)
    if not m:
        return {'css': None, 'hex': None, 'alpha': 1, 'text': t[:40] or '(none)'}
    name = '--color-' + m.group(1).replace('/', '-')
    raw = NDS[b][th].get(name)
    if raw is None:
        return {'css': None, 'hex': None, 'alpha': 1, 'text': 'not in token build'}
    return val(raw, int(m.group(2)) / 100 if m.group(2) else None)

rows = []
for r in ROWS:
    tok = r['Legacy token']
    legacy = {b: {th: val(LEG[b][th].get(tok)) if tok in LEG[b][th] else {'css': None, 'hex': None, 'alpha': 1, 'text': 'not defined'} for th in ('dark', 'light')} for b in BRANDS}
    v3 = {b: {th: nds_value(r['v2 target'], r['v2 expression'], b, th, legacy[b][th]) for th in ('dark', 'light')} for b in BRANDS}
    scoped = []
    for part in [p for p in r.get('Scoped override (3 Dec)', '').split(' || ') if p]:
        ref, rest = part.split(': ', 1); where, use = rest.split(': use ', 1); use, scope = use.rsplit(' (', 1)
        scoped.append({'ref': ref, 'where': where, 'use': use, 'scope': scope.rstrip(')')})
    rows.append({'ref': r['Ref'], 'family': r['Family'], 'token': tok, 'action': r['v2 action'],
                 'octTarget': r['October target (Final table)'], 'octDisp': r['October disposition'], 'octImpl': r['October mapper (as implemented)'],
                 'target': r['v2 target'], 'expr': r['v2 expression'],
                 'octFtn': {'dark': val(r['October Dark']) if r['October Dark'].startswith('#') else {'css': None, 'hex': None, 'alpha': 1, 'text': r['October Dark'] or '(none)'},
                            'light': val(r['October Light']) if r['October Light'].startswith('#') else {'css': None, 'hex': None, 'alpha': 1, 'text': r['October Light'] or '(none)'}},
                 'legacy': legacy, 'v3': v3, 'scoped': scoped, 'reason': r['Reason / note'], 'evidence': r['Evidence'], 'owner': r['Owner']})

# fix list
dev = (S / 'DEV-FIXES.md').read_text()
fixes, owner = [], None
for line in dev.split('\n'):
    if line.startswith('## '):
        owner = line[3:].split(' (')[0].strip()
    m = re.match(r'\| ([A-Z]-\d+) \| (.*) \|\s*$', line)
    if m and owner and owner != 'Summary':
        cells = [c.strip() for c in m.group(2).split(' | ')]
        if len(cells) >= 4:
            fixes.append({'id': m.group(1), 'owner': owner, 'where': cells[0], 'today': cells[1], 'change': cells[2], 'why': cells[3] if len(cells) > 4 else '', 'evidence': cells[-1]})
        elif len(cells) == 3:   # token build rows: Issue | Change | Evidence
            fixes.append({'id': m.group(1), 'owner': owner, 'where': '', 'today': cells[0], 'change': cells[1], 'why': '', 'evidence': cells[2]})

cov = []
for line in (S / 'COVERAGE.md').read_text().split('\n'):
    m = re.match(r'\| (R[23]-[\w]+) \| (.*?) \| (.*?) \|$', line)
    if m:
        cov.append({'rule': m.group(1), 'covered': m.group(2), 'owner': m.group(3)})

IMG = HOME / 'UDS-Colour-Migration-Handoff-v2/04_comparisons'
dst = OUT / 'migration-v3/img'
if dst.exists():
    shutil.rmtree(dst)
dst.mkdir(parents=True)
CAP = {
 'R3-31-login-lock-icon-compare': ('L-1', 'Login dialog: locked-account icon, all brands'),
 'R3-32-link-colour-compare': ('M-13', 'Text links on --color-primary: legacy, mapped, fixed'),
 'R3-32-link-issues-reported-vs-fixed': ('M-13', 'Link issue reports: reported vs fixed'),
 'R3-33-disabled-button-compare': ('M-14', 'Disabled Mooncake button in Dark'),
 'R3-34-sms-resend-compare': ('L-2', '2FA SMS resend line, all brands'),
 'odds2-Dark_Off': ('O-1', 'Odds button, Dark, production'),
 'odds2-Dark_Round_3': ('O-1', 'Odds button, Dark, with fixes'),
 'bar-Dark_Off': ('O-4', 'Bars in match cards, Dark, production'),
 'bar-Dark_Round_3': ('O-4', 'Bars in match cards, Dark, with fixes'),
 'fixture-card-r3-15': ('O-3', 'Match card gradient on surface tokens'),
 'light-badges-r3-07': ('Library', 'FTN Light filled offer badge (library topic)'),
 'light-tab-badge-r3-08': ('M-7', 'Betslip tab count badge, FTN Light'),
 'betslip-icon-r3-10': ('B-1', 'Active betslip tab icon, FTN Light'),
 'cmp-brands': ('M-4', 'Offer badges and brand switch: FTN, CP, PSK'),
 'PA-16924-reset-password-fixed-vs-token': ('L-6', 'Reset password: fixed Figma colours vs tokens'),
 'R3-35-36-login-links-lock-illustration-compare': ('L-3', 'Login dialog: error links, lock icon and e-mail illustration (3.44 vs 3.45)'),
}
imgs = []
for f in sorted(IMG.glob('*.png')):
    shutil.copy(f, dst / f.name)
    ref, cap = CAP.get(f.stem, ('', f.stem))
    imgs.append({'file': 'data/migration-v3/img/' + f.name, 'ref': ref, 'caption': cap})

from collections import Counter
data = {
    'meta': {'date': '2026-12-03', 'extension': '3.46.0', 'library': '2416477373548507558 (31 Oct 2026)',
             'base': 'October Final mapping table (11 Oct 2026) and CDN uds-mapper 1dc73a7a75e7',
             'repo': 'https://github.com/shuihuyu885-debug/UDS-Colour-Migration-Handoff-v2'},
    'counts': dict(Counter(r['action'] for r in rows)),
    'scopedCount': sum(len(r['scoped']) for r in rows), 'scopedVars': sum(1 for r in rows if r['scoped']),
    'rows': rows, 'fixes': fixes, 'coverage': cov, 'images': imgs,
}
js = 'window.NDS_MIGRATION_V3 = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n'
(OUT / 'migration-v3.js').write_text(js)
print(len(rows), 'rows;', len(fixes), 'fixes;', len(cov), 'coverage;', len(imgs), 'images;', data['scopedCount'], 'scoped on', data['scopedVars'], 'vars;', round(len(js) / 1024), 'KB')
