// Builds the Colour Foundation V2 proposal data (read-only).
//   node tools/v2/violet.mjs     # violet scale (OKLCH) -> tools/v2/violet.json
//   node tools/v2/build-v2.mjs   # -> data/foundation-v2.json and data/foundation-v2.js
import { writeFileSync, readFileSync } from 'node:fs';
import { resolve, runAll, diff, failCount, evalPair, BY, CTXS, LABEL, PAIRS, T } from './engine.mjs';
import { contrast, tr } from './oklch.mjs';
import { PREVIOUS, VIOLET, ov, D, L, ALL } from './scen.mjs';
const OUT = process.argv[2] || new URL('../../data', import.meta.url).pathname;
const violet = JSON.parse(readFileSync(new URL('./violet.json', import.meta.url)));
const NEW = { ...VIOLET, 'palette/brand/casa-yellow': '#FFEC00' };
const cr = (a, b) => tr(contrast(a, b));
// ---------- V2 scenario ----------
const V2tokens = { ...PREVIOUS.tokens,
  ...ov('color/content/selected', ['ftn-light'], 'palette/violet/40'),
  ...ov('color/content/active', ['ftn-light'], 'palette/violet/40'),
  ...ov('color/border/selected', ['ftn-light'], 'palette/violet/40'),
  ...ov('color/border/brand', ['ftn-light'], 'palette/violet/40'),
  ...ov('color/content/selected', ['cp-dark'], 'palette/brand/casa-yellow'),
  ...ov('color/content/active', ['cp-dark'], 'palette/brand/casa-yellow'),
};
const V2 = { tokens: V2tokens, newPalette: NEW, palette: { 'palette/brand/psk-secondary': '#FF0013' } };
const V2_ALIGN = { ...V2, palette: { ...V2.palette, 'palette/brand/psk-primary': '#1726E0' } };
const SC = { current: {}, previous: PREVIOUS, v2: V2 };
const res = Object.fromEntries(Object.entries(SC).map(([k, s]) => [k, runAll(s)]));
const resAlign = runAll(V2_ALIGN);
// ---------- helpers for fix rows ----------
const pairBy = (bg, fg, kind = 'text') => PAIRS.find((p) => p.background === bg && p.foreground === fg) || { id: 'extra', background: bg, foreground: fg, kind };
const row = (bg, fg, ctxs, kind) => ctxs.map((c) => { const p = pairBy(bg, fg, kind); const o = Object.fromEntries(Object.entries(SC).map(([k, s]) => { const e = evalPair(p, c, s); return [k, { r: e.r, pass: e.pass, fg: e.fg, bg: e.bg, fgChain: e.fgChain, bgChain: e.bgChain, context: !!e.context }]; })); return { ctx: c, label: LABEL[c], pair: `${fg} on ${bg}`, kind: p.kind || kind, ...o }; });
const val = (tok, ctx, sc) => { const r = resolve(tok, ctx, sc); return `${r.chain.slice(-1)[0]} ${r.hex}${r.alpha < 1 ? '@' + r.alpha : ''}`; };
const F = [];
function fix(o) { F.push(o); }
const CUR = {};
fix({ id: 'FIX-01', group: 'A', title: 'On-active text in FTN Light', token: 'color/content/on-active', collection: 'Brand', modes: 'FTN Light',
  current: val('color/content/on-active', 'ftn-light', CUR), previous: 'palette/base/black #000000', v2: 'palette/base/black #000000',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'B',
  reason: 'Still valid: the yellow active surface is unchanged and Fortuna Yellow is confirmed as the primary colour. Black on yellow also matches the Fortuna CTA exception (Fortuna Yellow body, Black text, toolkit p.16).',
  impact: 'Fixes on-active on surface/active and surface-hover/active in FTN Light. No regressions.',
  checks: [...row('color/surface/active', 'color/content/on-active', ['ftn-light', 'ftn-dark']), ...row('color/surface-hover/active', 'color/content/on-active', ['ftn-light'])] });
fix({ id: 'FIX-02', group: 'A', title: 'Selected text in FTN Light', token: 'color/content/selected', collection: 'Brand', modes: 'FTN Light',
  current: val('color/content/selected', 'ftn-light', CUR), previous: 'palette/brand/ftn-secondary #0125FF', v2: 'palette/violet/40 #5507DA (Electric Violet)',
  status: 'DESIGN DECISION REQUIRED', confidence: 'Medium', category: 'E',
  reason: 'The issue is still valid (yellow on white 1.36:1), but the previous answer used ftn-secondary blue, which no longer exists in the Fortuna 2026 palette (no blue in the toolkit). The toolkit names Electric Violet and Dark Violet as the secondary colours "used in typography, graphics and CTA buttons" (p.12), so Electric Violet is the brand-aligned candidate at 8.64:1 on white. It is not automatically right: selected state has not been defined as a violet role, and it must move together with content/active and border/selected in FTN Light (see V2-01).',
  impact: 'Fixes selected text in FTN Light. FTN Dark keeps yellow: Electric Violet is only 1.82:1 on the dark surface. Changes the FTN Light accent from blue to violet wherever selected/active are used.',
  checks: row('color/surface/primary', 'color/content/selected', ['ftn-light', 'ftn-dark']) });
fix({ id: 'FIX-03', group: 'A', title: 'LobBet hover surfaces', token: 'color/surface-hover/brand, surface-hover/selected, surface-hover/active, color-perma/surface/active-hover', collection: 'Brand', modes: 'LobBet',
  current: val('color/surface-hover/brand', 'lobbet', CUR), previous: 'palette/brand/lob-primary-dark #167043', v2: 'palette/brand/lob-primary-dark #167043 (interim)',
  status: 'KEEP PREVIOUS FIX', confidence: 'Medium', category: 'D',
  reason: 'Still fixes the 1.94:1 hover. Note: neither lob-primary (#1B8751) nor lob-primary-dark is an official LOB colour. The LOB toolkit uses LOB Green as the background and Mint/Lime as accents (p.25). Keep this as an interim fix and revisit it with the LobBet brand-surface decision (V2-05).',
  impact: 'Fixes 4 hover pairings in LobBet. No regressions.',
  checks: row('color/surface-hover/brand', 'color/content/on-brand', ['lobbet']) });
fix({ id: 'FIX-04', group: 'A', title: 'Text on money', token: 'color/content/on-money', collection: 'Brand', modes: 'All brand modes',
  current: val('color/content/on-money', 'ftn-dark', CUR), previous: 'palette/base/white #FFFFFF', v2: 'palette/base/white #FFFFFF',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'B', reason: 'Not brand-dependent (money green). Still 3.91 -> 5.35 in every mode; matches on-positive on the same green.', impact: 'Fixes 7 checks. No regressions.',
  checks: row('color/meaning/money', 'color/content/on-money', ['ftn-dark', 'ftn-light']) });
fix({ id: 'FIX-05', group: 'A', title: 'Sub-header text on CP and LobBet', token: 'color/content/on-sub-header', collection: 'Brand', modes: 'CP Dark, CP Light, LobBet',
  current: val('color/content/on-sub-header', 'cp-dark', CUR), previous: 'palette/base/white #FFFFFF', v2: 'palette/base/white #FFFFFF',
  status: 'KEEP PREVIOUS FIX', confidence: 'Medium', category: 'B',
  reason: 'Still valid on the current casa-primary (#D2252A) and lob-primary. It depends on two brand decisions: if casa-primary were aligned to the official Casa Red #ED1C24, white would drop to 4.38:1 (fail), so keep casa-primary (V2-02). LobBet white on #1B8751 is 4.53:1, a near-minimum pass.',
  impact: 'Fixes 3 checks. No regressions on the current palette.',
  checks: row('color/surface/brand', 'color/content/on-sub-header', ['cp-dark', 'lobbet']) });
fix({ id: 'FIX-06', group: 'A', title: 'Selected border in PSK Dark', token: 'color/border/selected', collection: 'Brand', modes: 'PSK Dark',
  current: val('color/border/selected', 'psk-dark', CUR), previous: 'palette/brand/psk-primary-light-content #75A6FF', v2: 'palette/brand/psk-primary-light-content #75A6FF',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'B',
  reason: 'Still needed with or without PSK alignment: Palatinate Blue #1726E0 would be even darker on the dark surface (1.79:1). psk-primary-light-content is already used for PSK Dark selected text.', impact: 'Fixes 1 check. No regressions.',
  checks: row('color/surface/primary', 'color/border/selected', ['psk-dark'], 'non-text') });
fix({ id: 'FIX-07', group: 'A', title: 'Input border visibility', token: 'color/border/input', collection: 'Theme', modes: 'Dark, Light',
  current: `Dark ${val('color/border/input', 'ftn-dark', CUR)} / Light ${val('color/border/input', 'ftn-light', CUR)}`, previous: 'Dark palette/grey/82 #7F7F9C / Light palette/grey/80 #8888A0', v2: 'Dark palette/grey/82 / Light palette/grey/80',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'E', reason: 'Neutral greys only; brand alignment does not affect it. Uses existing irregular grey steps (82, 80), which stay preserved.', impact: 'Fixes 7 checks. No regressions.',
  checks: row('color/surface/primary', 'color/border/input', ['ftn-dark', 'ftn-light'], 'non-text') });
fix({ id: 'FIX-08', group: 'A', title: 'Input surface in Light', token: 'color/surface/input', collection: 'Theme', modes: 'Light',
  current: val('color/surface/input', 'ftn-light', CUR), previous: 'palette/grey/120 #EBEBEF', v2: 'palette/grey/120 #EBEBEF',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'D', reason: 'Neutral; unchanged by V2. Keeps placeholder lighter than secondary text.', impact: 'Fixes 3 checks. No regressions.',
  checks: row('color/surface/input', 'color/content/placeholder', ['ftn-light']) });
fix({ id: 'FIX-09', group: 'A', title: 'Positive hover in Dark', token: 'color/meaning-hover/positive', collection: 'Brand', modes: 'Dark modes',
  current: val('color/meaning-hover/positive', 'ftn-dark', CUR), previous: 'literal #0D741B', v2: 'literal #0D741B (same as Light)',
  status: 'KEEP PREVIOUS FIX', confidence: 'Medium', category: 'D', reason: 'Not brand-dependent. Still 3.92 -> 5.94. There is no palette step equal to #0D741B (green/20 is the default positive colour, so aliasing it would remove the hover difference); keep the literal and note it as technical debt.', impact: 'Fixes 4 checks. No regressions.',
  checks: row('color/meaning-hover/positive', 'color/content/on-positive', ['ftn-dark']) });
fix({ id: 'FIX-10', group: 'B', title: 'Buttons on a brand header', token: 'usage rule: fill on color/surface/brand', collection: 'Brand', modes: 'All',
  current: 'surface/selected or surface/inverted-bw', previous: 'surface/betslip-badge + content/on-betslip-badge', v2: 'betslip-badge everywhere; for Fortuna the official CTA (Electric Violet body, Fortuna Yellow text) is a brand-aligned alternative',
  status: 'REVISE FIX', confidence: 'Medium', category: 'C',
  reason: 'Verified in all 7 modes: betslip-badge is at least 4.53:1 against every brand header (LobBet lowest). The Fortuna 2026 toolkit defines the standard CTA as Electric Violet with Fortuna Yellow text (p.15): 6.33:1 against the yellow header and 6.33:1 for its label. That is a better Fortuna answer than a black betslip badge, but there is no semantic token for it yet.',
  impact: 'No token change for the rule. A Fortuna CTA token would need review before creation.',
  checks: [...row('color/surface/brand', 'color/surface/betslip-badge', ALL, 'non-text')] });
fix({ id: 'FIX-11', group: 'B', title: 'Text on surface/inverted-bw', token: 'usage rule', collection: 'Theme', modes: 'All',
  current: 'content/primary-inverted (1:1)', previous: 'content/primary', v2: 'content/primary',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'A', reason: 'Both tokens are Theme; brand alignment cannot change them. 21:1 in every mode.', impact: 'No token change.',
  checks: row('color/surface/inverted-bw', 'color/content/primary', ['ftn-dark', 'ftn-light']) });
fix({ id: 'FIX-12', group: 'B', title: 'Retire on-content-primary', token: 'color/content/on-content-primary', collection: 'Theme', modes: 'All',
  current: 'deprecated, 1:1 on content/primary', previous: 'retire; use content/primary-inverted', v2: 'candidate: deprecate now, retire after a consumer usage scan',
  status: 'DEFER', confidence: 'Medium', category: 'B', reason: 'The replacement works (21:1), but consumer usage outside this library has not been scanned. Retirement is a breaking change for any file that binds it.', impact: 'None until the usage scan is done.',
  checks: row('color/content/primary', 'color/content/primary-inverted', ['ftn-light']) });
fix({ id: 'FIX-13', group: 'B', title: 'Tooltip text', token: 'usage rule', collection: 'Theme', modes: 'All',
  current: 'content/primary (black in Light)', previous: 'content/perma-white', v2: 'content/perma-white',
  status: 'KEEP PREVIOUS FIX', confidence: 'High', category: 'A', reason: 'Verified over 9 possible surfaces in 7 modes: perma-white on the 80% tooltip is at least 7.25:1 (worst case FTN Dark brand surface).', impact: 'No token change.',
  checks: row('color/overlay/tooltip-default', 'color/content/perma-white', ['ftn-light', 'ftn-dark']) });
fix({ id: 'FIX-14', group: 'B', title: 'Text on status overlays', token: 'usage rule', collection: 'Brand', modes: 'All',
  current: 'overlay/* at 80% behind on-* text', previous: 'opaque meaning/*', v2: 'opaque meaning/* for text-bearing status components; overlays stay for decorative tints',
  status: 'DEFER', confidence: 'Low', category: 'E', reason: 'Which components use overlay/* behind text (snackbar, banners) has not been confirmed. Estimates are 3.69 to 4.09:1 on light pages; the opaque meaning colours pass (5.35 to 5.93:1).', impact: 'Pending component usage review.',
  checks: row('color/overlay/positive', 'color/content/on-positive', ['ftn-light']) });
fix({ id: 'FIX-15', group: 'C', title: 'Offer-badge colour used as text', token: 'color/content/offer-badge', collection: 'Brand', modes: 'FTN Light, CP Dark, PSK Dark',
  current: val('color/content/offer-badge', 'ftn-light', CUR), previous: 'green/20, blue/100, red/100 (option)', v2: 'Option B preferred: keep badge colours for fills only; outline text badges are not used',
  status: 'DESIGN DECISION REQUIRED', confidence: 'Medium', category: 'E', reason: 'Badge colours are product colours, not brand colours, so the guidelines do not resolve it. Violet does not help: it is a Fortuna colour while badges differ per brand.', impact: 'Option A fixes 3 checks; Option B needs no token change.',
  checks: row('color/surface/primary', 'color/content/offer-badge', ['ftn-light', 'cp-dark', 'psk-dark']) });
fix({ id: 'FIX-16', group: 'C', title: 'Brand border on the page surface', token: 'color/border/brand', collection: 'Brand', modes: 'FTN Light, PSK Dark',
  current: `FTN Light ${val('color/border/brand', 'ftn-light', CUR)} / PSK Dark ${val('color/border/brand', 'psk-dark', CUR)}`, previous: 'FTN Light ftn-secondary #0125FF / PSK Dark psk-primary-light-content', v2: 'FTN Light palette/violet/40 #5507DA / PSK Dark psk-primary-light-content #75A6FF',
  status: 'REPLACE WITH V2 SOLUTION', confidence: 'Medium', category: 'D', reason: 'The previous FTN Light value was the retired Fortuna blue. Electric Violet is the official secondary and passes 8.64:1 on white. PSK Dark part is unchanged. Depends on the FIX-02 / V2-01 decision.', impact: 'Fixes 2 checks. No regressions.',
  checks: row('color/surface/primary', 'color/border/brand', ['ftn-light', 'psk-dark'], 'non-text') });
fix({ id: 'FIX-17', group: 'C', title: 'CP Dark selected / active colour', token: 'color/content/selected, color/content/active', collection: 'Brand', modes: 'CP Dark',
  current: val('color/content/selected', 'cp-dark', CUR), previous: 'palette/red/110 #EE7A68 (option)', v2: 'new palette/brand/casa-yellow #FFEC00 (official Casa yellow)',
  status: 'REPLACE WITH V2 SOLUTION', confidence: 'Medium', category: 'D',
  reason: 'The Casa 2024 guide defines a yellow (#FFEC00, p.6) used for headlines on red (p.11). CP Dark already shows a yellow accent, so the intent was right but it points at the Fortuna palette. Casa Yellow keeps the look (12.96:1 on the dark surface) and makes it brand-correct. Casa Red is not used here: it is only 2.9:1 on dark. Requires adding one primitive (review).',
  impact: 'No contrast change (both pass). Removes the cross-brand alias anomaly (SPA-022, SPA-023).',
  checks: row('color/surface/primary', 'color/content/selected', ['cp-dark']) });
fix({ id: 'FIX-18', group: 'C', title: 'Live indicator vs live badge', token: 'color/meaning/live', collection: 'Brand', modes: 'All',
  current: val('color/meaning/live', 'psk-dark', CUR), previous: 'dot uses content/mk-content-live (option)', v2: 'split the roles: meaning/live stays the badge fill; a separate indicator role is needed (candidate name for review, not created)',
  status: 'DESIGN DECISION REQUIRED', confidence: 'Medium', category: 'E', reason: 'Re-validated: changing meaning/live to a bright green still breaks on-live text (5.35 -> 2.59). mk-content-live works as a dot in Dark (7.51:1) but fails on white (2.09:1), so no existing token serves both themes. Brand guidelines do not define live colours.', impact: 'No token change proposed until the role split is reviewed.',
  checks: row('color/surface/primary', 'color/meaning/live', ['psk-dark', 'ftn-light'], 'non-text') });
// ---------- Additional V2 issues ----------
const NEWI = [
  { id: 'V2-01', severity: 'High', status: 'DESIGN DECISION REQUIRED', title: 'Fortuna blue is retired, but FTN Light still uses it', detail: 'Fortuna 2026 has no blue. FTN Light content/active and border/selected resolve to ftn-secondary #0125FF (also used by the wc-ako gradient styles). Proposal: move FTN Light content/selected, content/active, border/selected and border/brand together to palette/violet/40 (8.64:1 on white). FTN Dark stays on Fortuna Yellow.', tokens: ['color/content/active', 'color/border/selected'] },
  { id: 'V2-02', severity: 'High', status: 'REJECT', title: 'Do not align casa-primary to official Casa Red', detail: 'Official #ED1C24 vs current #D2252A. Aligning breaks 10 text checks (white on red 5.2 -> 4.38). Reject the alignment: classify #D2252A as an approved accessibility variant of Casa Red, keep the value and record the reason in the variable description.', tokens: ['palette/brand/casa-primary'] },
  { id: 'V2-03', severity: 'Medium', status: 'DESIGN DECISION REQUIRED', title: 'psk-primary is not Palatinate Blue', detail: 'Official #1726E0 vs current #1752BF. Aligning breaks 0 checks (white on Palatinate 8.78:1) but visibly changes every PSK brand surface. Deep Blue #011471 vs psk-primary-dark #1447A6 is a larger visual change and is not proposed.', tokens: ['palette/brand/psk-primary'] },
  { id: 'V2-04', severity: 'Low', status: 'REPLACE WITH V2 SOLUTION', title: 'psk-secondary is not Bright Red', detail: 'Official #FF0013 vs current #EB0011. No semantic token aliases psk-secondary, so aligning it changes 0 pairings.', tokens: ['palette/brand/psk-secondary'] },
  { id: 'V2-05', severity: 'Medium', status: 'DESIGN DECISION REQUIRED', title: 'LobBet brand surface uses a non-official green', detail: 'lob-primary #1B8751 (and its light/dark variants) is not in the LOB toolkit. Official: LOB Green background, Mint/Lime accents, Coral Red CTA with dark text (black on Coral 6.61:1). White on #1B8751 is only 4.53:1. Decide whether LobBet brand surfaces move to Mint with LOB Green text (8.97:1).', tokens: ['palette/brand/lob-primary'] },
  { id: 'V2-06', severity: 'Low', status: 'DEFER', title: 'Missing official colours', detail: 'Not in the palette: Warm Yellow #FFBD0B, Casa Yellow #FFEC00 (needed by FIX-17), Palatinate Blue, Deep Blue, Lime Green #D2F973, Light Green #CCF8E1, Coral Red #FF5353, Electric Violet and Dark Violet (covered by the violet scale). Add as primitives only where a semantic role needs them.', tokens: [] },
  { id: 'V2-07', severity: 'Medium', status: 'DESIGN DECISION REQUIRED', title: 'Violet cannot be used on dark surfaces at its official value', detail: 'Electric Violet is 1.82:1 on the dark surface and Dark Violet 1.02:1. If violet becomes an accent in Dark, it needs violet/110 or lighter (5.76:1+). The V2 proposal therefore keeps Fortuna Yellow as the Dark accent.', tokens: [] },
];
// ---------- Brand comparison ----------
const brand = [
  ['Fortuna', 'Fortuna Yellow', '#FFDB01', 'Primary brand colour (p.12)', 'palette/brand/ftn-primary', 'Matches'],
  ['Fortuna', 'Warm Yellow', '#FFBD0B', 'Gradient partner of Fortuna Yellow (p.12, p.43)', 'palette/brand/ftn-primary-dark (#E8B20B), ftn-sub-header (#FAC228)', 'Missing official colour'],
  ['Fortuna', 'Electric Violet', '#5507DA', 'Secondary: typography, graphics, CTA buttons (p.12); CTA body (p.15)', 'none (new palette/violet/40)', 'Missing official colour'],
  ['Fortuna', 'Dark Violet', '#260C60', 'Secondary: typography, graphics (p.12)', 'none (new palette/violet/10)', 'Missing official colour'],
  ['Fortuna', '(retired) blue', '#0125FF', 'Not in the 2026 toolkit', 'palette/brand/ftn-secondary (+ -dark, -light)', 'Requires design decision'],
  ['Casa', 'Casa Red (unnamed in guide)', '#ED1C24', 'Brand red; red overlay on banners (p.6, p.12)', 'palette/brand/casa-primary (#D2252A), casa-primary-light (#F02A30)', 'Potential approved UI variant'],
  ['Casa', 'Casa Yellow (unnamed in guide)', '#FFEC00', 'Headline colour on red (p.6, p.11)', 'none', 'Missing official colour'],
  ['PSK', 'Palatinate Blue', '#1726E0', 'Core tone (p.18-19)', 'palette/brand/psk-primary (#1752BF)', 'Confirmed brand mismatch'],
  ['PSK', 'Deep Blue', '#011471', 'Core tone; best background for red text (p.19, p.28)', 'palette/brand/psk-primary-dark (#1447A6)', 'Requires design decision'],
  ['PSK', 'Bright Red', '#FF0013', 'Core tone; highlight and CTA (p.19, p.24, p.31)', 'palette/brand/psk-secondary (#EB0011), psk-secondary-light (#FF0818)', 'Confirmed brand mismatch'],
  ['PSK', 'Snow White', '#FFFFFF', 'Swatch only (p.19)', 'palette/base/white', 'Matches (reuse global white)'],
  ['LobBet', 'LOB Green', '#0F2E22', 'Primary: background (p.25)', 'palette/brand/lob-green', 'Matches'],
  ['LobBet', 'Mint Green', '#4CE588', 'Primary: organic social (p.25)', 'palette/brand/lob-mint', 'Matches'],
  ['LobBet', 'Lime Green', '#D2F973', 'Primary: organic social; gradient with Mint (p.25-26)', 'none', 'Missing official colour'],
  ['LobBet', 'Light Green', '#CCF8E1', 'Secondary: subheadline (p.25, p.31)', 'none', 'Missing official colour'],
  ['LobBet', 'Coral Red', '#FF5353', 'Secondary: CTA button, key value copy (p.25, p.31)', 'none', 'Missing official colour'],
  ['LobBet', '(non-official) mid green', '#1B8751', 'Not in the toolkit', 'palette/brand/lob-primary (+ -dark, -light)', 'Requires design decision'],
].map(([b, name, hex, role, current, cls]) => ({ brand: b, name, hex, role, current, classification: cls }));
const sources = [
  { brand: 'Fortuna', file: 'Fortuna visual toolkit 2026_ver4 1.pdf', pages: 'p.12 palette, p.15-16 CTA, p.26-28 headlines' },
  { brand: 'Casa', file: 'Casa_Visual identity 2024.pdf', pages: 'p.6 brand colours, p.11-13 usage' },
  { brand: 'PSK', file: 'PSK 2025-Toolkit-CZMB93A98A 1.pdf', pages: 'p.18-19 palette, p.24-31 usage' },
  { brand: 'LobBet', file: 'LOB Visual Identity Toolkit 8.pdf', pages: 'p.25-26 palette, p.31-36 usage' },
];
// ---------- Regression summary ----------
const sum = (k) => ({ failing: failCount(res[k]), checks: res[k].length * CTXS.length });
const d_cp = diff(res.current, res.previous), d_cv = diff(res.current, res.v2), d_pv = diff(res.previous, res.v2), d_al = diff(res.v2, resAlign);
const remaining = res.v2.flatMap((p) => p.results.filter((r) => !r.pass).map((r) => ({ pair: p.id, fg: p.foreground, bg: p.background, ctx: LABEL[r.ctx], r: r.r, context: !!r.context })));
const regression = { scenarios: { current: sum('current'), previous: sum('previous'), v2: sum('v2') },
  currentToPrevious: { fixed: d_cp.fixed.length, broke: d_cp.broke }, currentToV2: { fixed: d_cv.fixed.length, broke: d_cv.broke }, previousToV2: { fixed: d_pv.fixed, broke: d_pv.broke, changed: d_pv.changed },
  pskAlignmentOnTopOfV2: { fixed: d_al.fixed.length, broke: d_al.broke, changed: d_al.changed }, remainingInV2: remaining,
  pairs: res.current.map((p, i) => ({ id: p.id, fg: p.foreground, bg: p.background, kind: p.kind, classification: p.classification,
    cells: CTXS.map((c, j) => ({ ctx: c, current: { r: p.results[j].r, pass: p.results[j].pass, fg: p.results[j].fg, bg: p.results[j].bg, context: !!p.results[j].context, fgChain: p.results[j].fgChain, bgChain: p.results[j].bgChain }, previous: { r: res.previous[i].results[j].r, pass: res.previous[i].results[j].pass, fg: res.previous[i].results[j].fg, bg: res.previous[i].results[j].bg }, v2: { r: res.v2[i].results[j].r, pass: res.v2[i].results[j].pass, fg: res.v2[i].results[j].fg, bg: res.v2[i].results[j].bg, fgChain: res.v2[i].results[j].fgChain, bgChain: res.v2[i].results[j].bgChain } })) })) };
// token impact: which semantic tokens change in V2 and where
const impact = Object.entries(V2.tokens).map(([k, to]) => { const [tok, ctx] = k.split('|'); const cur = resolve(tok, ctx); const nw = resolve(tok, ctx, V2); return { token: tok, collection: BY.get(tok).collection, ctx: LABEL[ctx], from: `${cur.chain.slice(-1)[0]} ${cur.hex}`, to: `${nw.chain.slice(-1)[0]} ${nw.hex}`, pairsAffected: PAIRS.filter((p) => p.background === tok || p.foreground === tok).map((p) => p.id), aliasedBy: BY.get(tok).aliasedBy }; });
const data = { meta: { builtAt: new Date().toISOString(), figmaFingerprint: 1353698042, figmaExportedAt: T.meta.exportedAt, note: 'Read-only proposal. Nothing in Figma, tokens or repositories was changed.' }, sources, brand, violet, fixes: F, newIssues: NEWI, regression, impact, scenarioDefs: { previous: PREVIOUS.tokens, v2: V2.tokens, v2Palette: V2.palette, newPalette: NEW } };
writeFileSync(OUT + '/foundation-v2.json', JSON.stringify(data, null, 1));
writeFileSync(OUT + '/foundation-v2.js', '// Generated by tools/v2/build-v2.mjs. Read-only proposal data.\nwindow.NDS_V2 = ' + JSON.stringify(data) + ';\n');
console.log(JSON.stringify(regression.scenarios), '\ncurrent->previous fixed', d_cp.fixed.length, 'broke', d_cp.broke.length, '\ncurrent->v2 fixed', d_cv.fixed.length, 'broke', d_cv.broke.length, '\nprevious->v2 fixed', d_pv.fixed.length, 'broke', d_pv.broke.length, 'changed', d_pv.changed, '\npsk alignment broke', d_al.broke.length, 'changed', d_al.changed, '\nremaining in v2', remaining.length);
d_pv.fixed.forEach((x) => console.log('  prev->v2 fixed', x)); d_pv.broke.forEach((x) => console.log('  prev->v2 BROKE', x));
console.log('fix statuses', F.map((f) => f.id + ':' + f.status).join(' | '));
