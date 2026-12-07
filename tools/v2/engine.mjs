import { readFileSync } from 'node:fs';
import { contrast, tr } from './oklch.mjs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../', import.meta.url));
export const T = JSON.parse(readFileSync(R + 'data/nds-colour-tokens.json', 'utf8'));
export const PAIRS = JSON.parse(readFileSync(R + 'data/semantic-pairs.json', 'utf8')).pairs;
export const BY = new Map(T.variables.map((v) => [v.name, v]));
export const CTX = T.meta.contexts; export const CTXS = CTX.map((c) => c.id); export const LABEL = Object.fromEntries(CTX.map((c) => [c.id, c.label]));
const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const over = (t, a, u) => t.map((c, i) => Math.round(c * a + u[i] * (1 - a)));
const toHex = (rgb) => '#' + rgb.map((c) => c.toString(16).padStart(2, '0')).join('').toUpperCase();
// scenario = { tokens: { 'token|ctx': 'palette/x' | '#HEX' }, palette: { 'palette/x': '#HEX' }, newPalette: { 'palette/violet/40': '#HEX' } }
export function resolve(name, ctx, sc = {}) {
  const ov = sc.tokens?.[`${name}|${ctx}`];
  if (ov) {
    if (ov.startsWith('#')) return { hex: ov, alpha: 1, chain: [name, `literal ${ov}`] };
    const hex = sc.newPalette?.[ov] || sc.palette?.[ov] || BY.get(ov)?.resolvedByMode.Base.hex;
    if (!hex) throw new Error('Unknown palette ' + ov);
    return { hex, alpha: 1, chain: [name, ov] };
  }
  const v = BY.get(name);
  const base = v.collection === 'Base' ? v.resolvedByMode.Base : v.resolvedByContext[ctx];
  const last = base.chain[base.chain.length - 1];
  if (sc.palette?.[last]) return { hex: sc.palette[last], alpha: base.alpha, chain: [...base.chain.slice(0, -1), `${last} (aligned ${sc.palette[last]})`] };
  return { hex: base.hex, alpha: base.alpha, chain: base.chain };
}
export function evalPair(p, ctx, sc = {}) {
  const bg = resolve(p.background, ctx, sc), fg = resolve(p.foreground, ctx, sc);
  const th = p.kind === 'non-text' ? 3 : 4.5;
  if (bg.alpha < 1) {
    const ests = ['color/surface/primary', 'color/background/base'].map((n) => { const u = resolve(n, ctx, sc); const b = toHex(over(hexRgb(bg.hex), bg.alpha, hexRgb(u.hex))); const f = fg.alpha < 1 ? toHex(over(hexRgb(fg.hex), fg.alpha, hexRgb(b))) : fg.hex; return contrast(f, b); });
    const r = Math.min(...ests);
    return { ctx, r: tr(r), pass: r >= th, context: true, bg: bg.hex + '@' + bg.alpha, fg: fg.hex, bgChain: bg.chain, fgChain: fg.chain };
  }
  const f = fg.alpha < 1 ? toHex(over(hexRgb(fg.hex), fg.alpha, hexRgb(bg.hex))) : fg.hex;
  const r = contrast(f, bg.hex);
  return { ctx, r: tr(r), pass: r >= th, bg: bg.hex, fg: fg.hex + (fg.alpha < 1 ? '@' + fg.alpha : ''), bgChain: bg.chain, fgChain: fg.chain };
}
export function runAll(sc = {}, pairs = PAIRS) {
  return pairs.map((p) => ({ id: p.id, background: p.background, foreground: p.foreground, kind: p.kind, classification: p.classification, results: CTXS.map((c) => evalPair(p, c, sc)) }));
}
export function diff(a, b) {
  const fixed = [], broke = [], changed = [];
  a.forEach((pa, i) => pa.results.forEach((ra, j) => { const rb = b[i].results[j]; const key = `${pa.id} ${pa.foreground} on ${pa.background} [${LABEL[ra.ctx]}]`;
    if (!ra.pass && rb.pass) fixed.push(`${key} ${ra.r} -> ${rb.r}`);
    if (ra.pass && !rb.pass) broke.push(`${key} ${ra.r} -> ${rb.r}`);
    if (ra.r !== rb.r) changed.push({ pair: pa.id, ctx: ra.ctx, from: ra.r, to: rb.r }); }));
  return { fixed, broke, changed: changed.length };
}
export const failCount = (res) => res.reduce((n, p) => n + p.results.filter((r) => !r.pass).length, 0);
