// Cross-impact simulation for the V2.1 proposals (read-only).
//
//   node tools/v2/crossimpact.mjs
//
// Applies each proposal's token overrides to the V2 library (data/v2/), re-evaluates every audited pairing
// in all 7 brand/theme contexts, and also every unaudited combination of a changed token with the surfaces
// it could sit on. Results are weighted by pairing strength:
//   T1 Confirmed pairing · T2 Strong candidate · T3 Needs design review · T4 not a semantic pairing (unlinked)
// Output: data/v2/proposals-impact.json
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../', import.meta.url));
const T = JSON.parse(readFileSync(R + 'data/v2/nds-colour-tokens.json', 'utf8'));
const PAIRS = JSON.parse(readFileSync(R + 'data/v2/semantic-pairs.json', 'utf8')).pairs;
const BY = new Map(T.variables.map((v) => [v.name, v]));
const CTX = T.meta.contexts.map((c) => c.id);
const LABEL = Object.fromEntries(T.meta.contexts.map((c) => [c.id, c.label]));
const LIGHT = T.meta.contexts.filter((c) => c.theme === 'Light').map((c) => c.id);
const DARK = T.meta.contexts.filter((c) => c.theme === 'Dark').map((c) => c.id);
const TIER = { 'Confirmed pairing': 'T1', 'Strong candidate': 'T2', 'Needs design review': 'T3' };
const pal = (n) => BY.get(n).resolvedByMode.Base.hex;

// ---- WCAG maths, same as tools/build-audit.mjs ----
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const over = (top, a, under) => top.map((c, i) => c * a + under[i] * (1 - a));
const tr = (x) => Math.floor(x * 100) / 100;

// Value of a token in a context, with overrides { 'token|ctx': { hex, alpha? } } applied anywhere in its alias chain.
function val(name, ctx, ov) {
  const v = BY.get(name);
  const base = v.collection === 'Base' ? v.resolvedByMode.Base : v.resolvedByContext[ctx];
  for (const step of base.chain) { const o = ov[`${step}|${ctx}`]; if (o) return { hex: o.hex, alpha: o.alpha ?? base.alpha }; }
  return { hex: base.hex, alpha: base.alpha };
}
function evalPair(fgName, bgName, kind, ctx, ov) {
  const th = kind === 'non-text' ? 3 : 4.5;
  const bg = val(bgName, ctx, ov), fg = val(fgName, ctx, ov);
  const comp = (b) => ratio(fg.alpha < 1 ? over(rgb(fg.hex), fg.alpha, b) : rgb(fg.hex), b);
  if (bg.alpha < 1) {
    const r = Math.min(...['color/surface/primary', 'color/background/base'].map((u) => comp(over(rgb(bg.hex), bg.alpha, rgb(val(u, ctx, ov).hex)))));
    return { r: tr(r), pass: r >= th };
  }
  const r = comp(rgb(bg.hex));
  return { r: tr(r), pass: r >= th };
}

// Unaudited combinations: a changed foreground on every opaque surface, or every content token on a changed fill.
// T4 is limited to surfaces text and indicators really sit on, and to text tokens that are really used as text.
const SURFACES = ['color/background/base', 'color/surface/primary', 'color/surface/secondary', 'color/surface/panel', 'color/surface/action', 'color/surface/navigation', 'color/surface/input'];
const CONTENT = ['color/content/primary', 'color/content/secondary', 'color/content/perma-white', 'color/content/perma-black'];
const audited = new Set(PAIRS.map((p) => `${p.foreground}|${p.background}`));
const isFg = (n) => /\/(content|meaning|border)\//.test(n) || /^color\/(content|meaning|border)\//.test(n);

function simulate(prop) {
  const ov = prop.overrides || {};
  const pairs = prop.pairs || PAIRS;
  const rows = [];
  for (const p of pairs) for (const ctx of CTX) {
    const before = evalPair(p.foreground, p.background, p.kind, ctx, {});
    const pa = prop.redefine?.[p.id] || p;
    const after = evalPair(pa.foreground, pa.background, p.kind, ctx, ov);
    if (before.r === after.r && before.pass === after.pass) continue;
    rows.push({ pair: p.id, tier: TIER[p.classification], fg: pa.foreground, bg: p.background, kind: p.kind, ctx: LABEL[ctx], before: before.r, after: after.r,
      outcome: !before.pass && after.pass ? 'fixed' : before.pass && !after.pass ? 'broken' : after.r > before.r ? 'better' : 'worse' });
  }
  // T4: unaudited combinations of each changed token
  const changed = [...new Set(Object.keys(ov).map((k) => k.split('|')[0]))];
  const t4 = [];
  for (const tok of changed) {
    const ctxs = [...new Set(Object.keys(ov).filter((k) => k.startsWith(tok + '|')).map((k) => k.split('|')[1]))];
    const combos = isFg(tok) ? SURFACES.map((s) => [tok, s]) : CONTENT.map((c) => [c, tok]);
    for (const [fg, bg] of combos) {
      if (audited.has(`${fg}|${bg}`) || fg === bg) continue;
      const kind = /border\//.test(fg) ? 'non-text' : 'text';
      for (const ctx of ctxs) {
        const b = evalPair(fg, bg, kind, ctx, {}), a = evalPair(fg, bg, kind, ctx, ov);
        if (b.pass !== a.pass) t4.push({ fg, bg, ctx: LABEL[ctx], before: b.r, after: a.r, outcome: a.pass ? 'fixed' : 'broken' });
      }
    }
  }
  const count = (tier, o) => rows.filter((r) => r.tier === tier && r.outcome === o).length;
  const tiers = Object.fromEntries(['T1', 'T2', 'T3'].map((t) => [t, { fixed: count(t, 'fixed'), broken: count(t, 'broken'), better: count(t, 'better'), worse: count(t, 'worse') }]));
  tiers.T4 = { fixed: t4.filter((x) => x.outcome === 'fixed').length, broken: t4.filter((x) => x.outcome === 'broken').length };
  return { id: prop.id, title: prop.title, tiers, rows, t4 };
}

const each = (ctxs, tok, v) => Object.fromEntries(ctxs.map((c) => [`${tok}|${c}`, v]));
const PROPOSALS = [
  // PR-01: FTN Light is already lime/30 in the library; the open part is CP Dark and PSK Dark.
  { id: 'PR-01A', title: 'offer-badge text: CP Dark blue/110, PSK Dark red/120', overrides: { 'color/content/offer-badge|cp-dark': { hex: pal('palette/blue/110') }, 'color/content/offer-badge|psk-dark': { hex: pal('palette/red/120') } } },
  { id: 'PR-03A', title: 'status overlays 95% in Light', overrides: { ...each(LIGHT, 'color/overlay/error', { hex: pal('palette/red/60'), alpha: 0.95 }), ...each(LIGHT, 'color/overlay/info', { hex: pal('palette/blue/60'), alpha: 0.95 }), ...each(LIGHT, 'color/overlay/positive', { hex: pal('palette/green/20'), alpha: 0.95 }) } },
  { id: 'PR-03C', title: 'status overlays 95% in all modes', overrides: { ...each(CTX, 'color/overlay/error', { hex: pal('palette/red/60'), alpha: 0.95 }), ...each(CTX, 'color/overlay/info', { hex: pal('palette/blue/60'), alpha: 0.95 }), ...each(CTX, 'color/overlay/positive', { hex: pal('palette/green/20'), alpha: 0.95 }) } },
  { id: 'PR-04A', title: 'tooltip text uses new on-tooltip (white)', redefine: { P50: { foreground: 'color/content/perma-white', background: 'color/overlay/tooltip-default' } } },
  { id: 'PR-05A', title: 'invert on-content-primary', overrides: { ...each(DARK, 'color/content/on-content-primary', { hex: '#000000' }), ...each(LIGHT, 'color/content/on-content-primary', { hex: '#FFFFFF' }) } },
  { id: 'PR-06B', title: 'inverted-bw as a true inverse', overrides: { ...each(DARK, 'color/surface/inverted-bw', { hex: '#FFFFFF' }), ...each(LIGHT, 'color/surface/inverted-bw', { hex: '#000000' }) } },
  { id: 'PR-08B', title: 'disabled text Light grey/84', overrides: each(LIGHT, 'color/content/disabled', { hex: pal('palette/grey/84') }) },
  { id: 'PR-09A', title: 'new live-indicator for the dot', redefine: { P59: { foreground: 'color/meaning/live-indicator', background: 'color/surface/primary' } },
    overrides: { 'color/meaning/live-indicator|ftn-dark': { hex: pal('palette/brand/ftn-primary') }, ...each(['ftn-light', 'cp-light', 'psk-light'], 'color/meaning/live-indicator', { hex: pal('palette/green/20') }), ...each(['cp-dark', 'psk-dark', 'lobbet'], 'color/meaning/live-indicator', { hex: pal('palette/green/60') }) } },
  { id: 'PR-09X', title: 'change meaning/live itself', overrides: { ...each(['ftn-light', 'cp-light', 'psk-light'], 'color/meaning/live', { hex: pal('palette/green/20') }), ...each(['cp-dark', 'psk-dark', 'lobbet'], 'color/meaning/live', { hex: pal('palette/green/60') }) } },
];
// live-indicator does not exist yet: give it a base entry so val() can resolve it
// Its baseline is what dots use today (meaning/live), so before/after compares like with like.
BY.set('color/meaning/live-indicator', { name: 'color/meaning/live-indicator', collection: 'Brand', resolvedByContext: Object.fromEntries(CTX.map((c) => [c, { ...BY.get('color/meaning/live').resolvedByContext[c], chain: ['color/meaning/live-indicator'] }])) });

// sanity: baseline failing count must match the V2 audit
let base = 0; for (const p of PAIRS) for (const c of CTX) if (!evalPair(p.foreground, p.background, p.kind, c, {}).pass) base++;
const results = PROPOSALS.map(simulate);
const META = JSON.parse(readFileSync(R + 'tools/v2/proposals.json', 'utf8'));
const out = { builtAt: new Date().toISOString(), baselineFailing: base, baselineChecks: PAIRS.length * CTX.length, proposals: META.proposals, results: results.map(({ rows, t4, ...r }) => ({ ...r, rows: rows.filter((x) => x.outcome !== 'better'), t4Broken: t4.filter((x) => x.outcome === 'broken').slice(0, 30), t4Fixed: t4.filter((x) => x.outcome === 'fixed').length })) };
writeFileSync(R + 'data/v2/proposals-impact.json', JSON.stringify(out, null, 1) + '\n');
writeFileSync(R + 'data/v2/proposals-impact.js', '// Generated by tools/v2/crossimpact.mjs. Do not edit.\nwindow.NDS_V2_PROPOSALS = ' + JSON.stringify(out) + ';\n');
console.log('baseline failing', base);
for (const r of results) {
  const t = r.tiers;
  console.log(`${r.id.padEnd(7)} ${r.title.padEnd(48)} T1 +${t.T1.fixed}/-${t.T1.broken} (${t.T1.better}↑ ${t.T1.worse}↓) | T2 +${t.T2.fixed}/-${t.T2.broken} (${t.T2.better}↑ ${t.T2.worse}↓) | T3 +${t.T3.fixed}/-${t.T3.broken} (${t.T3.better}↑ ${t.T3.worse}↓) | T4 +${t.T4.fixed}/-${t.T4.broken}`);
  r.rows.filter((x) => x.outcome !== 'fixed' && x.outcome !== 'better').forEach((x) => console.log(`      ${x.outcome} ${x.tier} ${x.pair} ${x.fg} on ${x.bg} [${x.ctx}] ${x.before} -> ${x.after}`));
  r.t4.filter((x) => x.outcome === 'broken').slice(0, 8).forEach((x) => console.log(`      T4 broken ${x.fg} on ${x.bg} [${x.ctx}] ${x.before} -> ${x.after}`));
}
