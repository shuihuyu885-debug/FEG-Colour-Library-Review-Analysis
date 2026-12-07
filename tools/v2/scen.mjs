import { readFileSync } from 'node:fs';
const V = JSON.parse(readFileSync(new URL('./violet.json', import.meta.url)));
export const VIOLET = Object.fromEntries(V.scale.map((s) => [`palette/violet/${s.step}`, s.hex]));
const D = ['ftn-dark', 'cp-dark', 'psk-dark', 'lobbet'], L = ['ftn-light', 'cp-light', 'psk-light'], ALL = [...D, ...L];
const ov = (tok, ctxs, to) => Object.fromEntries(ctxs.map((c) => [`${tok}|${c}`, to]));
// Yesterday's proposal (value changes incl. the design-decision options as drawn)
export const PREVIOUS = { tokens: {
  ...ov('color/content/on-active', ['ftn-light'], 'palette/base/black'),
  ...ov('color/content/selected', ['ftn-light'], 'palette/brand/ftn-secondary'),
  ...['color/surface-hover/brand', 'color/surface-hover/selected', 'color/surface-hover/active', 'color-perma/surface/active-hover'].reduce((o, t) => ({ ...o, ...ov(t, ['lobbet'], 'palette/brand/lob-primary-dark') }), {}),
  ...ov('color/content/on-money', ALL, 'palette/base/white'),
  ...ov('color/content/on-sub-header', ['cp-dark', 'cp-light', 'lobbet'], 'palette/base/white'),
  ...ov('color/border/selected', ['psk-dark'], 'palette/brand/psk-primary-light-content'),
  ...ov('color/border/input', D, 'palette/grey/82'), ...ov('color/border/input', L, 'palette/grey/80'),
  ...ov('color/surface/input', L, 'palette/grey/120'),
  ...ov('color/meaning-hover/positive', D, '#0D741B'),
  ...ov('color/content/offer-badge', ['ftn-light'], 'palette/green/20'), ...ov('color/content/offer-badge', ['cp-dark'], 'palette/blue/100'), ...ov('color/content/offer-badge', ['psk-dark'], 'palette/red/100'),
  ...ov('color/border/brand', ['ftn-light'], 'palette/brand/ftn-secondary'), ...ov('color/border/brand', ['psk-dark'], 'palette/brand/psk-primary-light-content'),
  ...ov('color/content/selected', ['cp-dark'], 'palette/red/110'), ...ov('color/content/active', ['cp-dark'], 'palette/red/110'),
} };
export { ov, D, L, ALL };
