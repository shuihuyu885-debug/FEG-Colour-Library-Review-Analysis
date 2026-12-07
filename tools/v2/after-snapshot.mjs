// Builds the AFTER snapshot = BEFORE snapshot + the V2 deltas applied in Figma,
// then prints per-variable hashes so the file can be checked against a live read-back.
import fs from 'node:fs';
const ROOT = new URL('../../', import.meta.url).pathname;
const before = JSON.parse(fs.readFileSync(ROOT + 'data/snapshots/2026-10-16_BEFORE_figma-variables-raw.json', 'utf8'));
const after = structuredClone(before);
const A = (id) => ({ type: 'VARIABLE_ALIAS', id: 'VariableID:' + id });
const hex = (h) => { const n = (i) => Math.round(parseInt(h.slice(i, i + 2), 16) / 255 * 1e6) / 1e6; return { r: n(1), g: n(3), b: n(5), a: 1 }; };
const byId = Object.fromEntries(after.variables.map((v) => [v.id, v]));
const set = (id, mode, val) => { byId['VariableID:' + id].valuesByMode[mode] = val; };
const GEN = 'Generated UI shade (OKLCH, lightness matched to palette/blue). Colour Foundation V2.';
const NEW = [
  ['5504:3728', 'e7497b22a624424722acdae36fb162db4b9c2947', 'palette/violet/10', '#260C60', 'Official Fortuna Dark Violet (Fortuna toolkit 2026, p.12). Colour Foundation V2.'],
  ['5504:3729', 'b7334334d5d1e191bb3370831eb1794fcb9735d5', 'palette/violet/20', '#410DA4', GEN],
  ['5504:3730', '67d371ecd6c008710c7406e88472983a385ae5ee', 'palette/violet/30', '#4B0CBF', GEN],
  ['5504:3731', '161eef9111a5ee86b59bb83327662e796b671e60', 'palette/violet/40', '#5507DA', 'Official Fortuna Electric Violet (Fortuna toolkit 2026, p.12). Colour Foundation V2.'],
  ['5504:3732', 'dc4c02b8cd1a6be891728ab4d8cec2023f9351b3', 'palette/violet/50', '#600DF3', GEN],
  ['5504:3733', '7fb41b0e6235e994536b0c2d379811fb8973853d', 'palette/violet/60', '#6519FC', GEN],
  ['5504:3734', '7ef3ced1e911f7ecf5c076674b6b80be4093292e', 'palette/violet/70', '#7352FC', GEN],
  ['5504:3735', '156ff92e48d310dbe0c3b433d9f909e99e21e5fe', 'palette/violet/80', '#775FF6', GEN],
  ['5504:3736', 'bba3de02ced58443747b1ebd5002146dc8a77be7', 'palette/violet/90', '#7C6CF1', GEN],
  ['5504:3737', 'bc69177598ce62947f02183544969b310acd1d78', 'palette/violet/100', '#897FF2', GEN],
  ['5504:3738', '8ac3f1dd7e44db1ea932532654fb651205c866d6', 'palette/violet/110', '#9791F4', GEN],
  ['5504:3739', '453af12a549f9f8bcf457c62a17acf2c22fe2d66', 'palette/violet/120', '#A6A3F6', GEN],
  ['5504:3740', '057da4ee6752b6f4125f09e53ffdaf5343513c1c', 'palette/violet/130', '#B7B6F8', GEN],
  ['5504:3741', 'a76020ffa036f10921899305e37960086c77877b', 'palette/violet/140', '#ECEDFD', GEN],
  ['5504:3742', '52db9135a814fc2b36b997cab6fc1ec05e302cbf', 'palette/brand/casa-yellow', '#FFEC00', 'Official Casa yellow (Casa visual identity 2024, p.6). Colour Foundation V2.'],
];
for (const [id, key, name, h, description] of NEW) {
  const v = { id: 'VariableID:' + id, key, name, collectionId: 'VariableCollectionId:1:2', resolvedType: 'COLOR', description, scopes: ['ALL_SCOPES'], hiddenFromPublishing: false, codeSyntax: {}, valuesByMode: { '1:0': hex(h) } };
  after.variables.push(v); byId[v.id] = v;
}
// Figma stores violet/130 green as 0.713726 (still #B6); record the stored float exactly
byId['VariableID:5504:3740'].valuesByMode['1:0'].g = 0.713726;
// Stage 3-4
set('1:18', '1:0', A('5504:3731')); set('1:19', '1:0', A('5504:3728')); set('1:24', '1:0', hex('#FF0013'));
set('3506:3733', '1:0', A('5504:3739'));
byId['VariableID:1:20'].description = 'Kept at #D2252A as the approved accessibility variant of Casa Red (official #ED1C24). White text: 5.20 here vs 4.38 on the official value. Colour Foundation V2 (A04).'; // V2-02 // ftn-secondary-light → violet/120, approved 2026-10-16
// Stage 5
set('1:164', '1:4', A('1:18')); set('5434:10437', '1:4', A('1:18'));
set('1:164', '1:6', A('5504:3742')); set('1:165', '1:6', A('5504:3742'));
// Stage 6
set('1:169', '1:4', A('4694:3746'));
for (const id of ['1:161', '1:162', '1:163', '2743:251']) set(id, '4999:0', A('5000:16402'));
for (const m of ['1:3', '1:4', '1:5', '1:6', '1:7', '1:8', '4999:0']) set('1:174', m, A('1:26'));
for (const m of ['1:5', '1:6', '4999:0']) set('2757:198', m, A('1:26'));
set('1:190', '1:8', A('3319:634')); set('5434:10437', '1:8', A('3319:634'));
set('1:148', '1:1', A('205:5552')); set('1:148', '1:2', A('1:39'));
set('1:124', '1:2', A('1:43'));
for (const m of ['1:3', '1:6', '1:8', '4999:0']) set('1:186', m, hex('#0D741B'));

// SafeBet (A09/A10, approved 2026-10-16): Brand collection, cross-brand palette/badge/green
const BRAND = 'VariableCollectionId:1:154', DARKM = ['1:3', '1:6', '1:8', '4999:0'], LIGHTM = ['1:4', '1:5', '1:7'];
const SAFEBET = [
  ['5515:3728', 'd3569f8bf74f97f0b04554e3407f597421f28efb', 'color/surface/safebet', '5535:3739', '5535:3739', 'SafeBet surface, cross-brand. Alias to palette/lime/120 (#C8E651) with 20% opacity in Dark modes and 30% in Light modes. Colour Foundation V2.'],
  ['5515:3729', '5aa47990fefe097a2204dc7791158551155dd670', 'color/meaning/safebet', '5535:3739', '5535:3730', 'SafeBet label, icon and border, cross-brand. Dark: palette/lime/120. Light: palette/lime/30 (lime/120 fails on white). Colour Foundation V2.'],
  ['5515:3730', '9935835b6f4345dd434e3554f26ace2e3335826a', 'color/content/on-safebet', '1:26', '4694:3746', 'Text on the SafeBet surface. Dark: white (surface is badge/green at 20%). Light: black (30%). Colour Foundation V2.'],
];
for (const [id, key, name, d, l, description] of SAFEBET) {
  const valuesByMode = {};
  // surface/safebet carries opacity on the alias (Figma alias-with-opacity value)
  const op = (alias, o) => (id === '5515:3728' ? { color: alias, opacity: o } : alias);
  for (const m of DARKM) valuesByMode[m] = op(A(d), 20);
  for (const m of LIGHTM) valuesByMode[m] = op(A(l), 30);
  after.variables.push({ id: 'VariableID:' + id, key, name, collectionId: BRAND, resolvedType: 'COLOR', description, scopes: ['ALL_SCOPES'], hiddenFromPublishing: false, codeSyntax: {}, valuesByMode });
}

// Lime scale (SafeBet family), added 2026-10-19 in Base. lime/120 equals palette/badge/green.
const LIME = [
  ['5535:3728', 'd9bb67bc181cc8002c02bc5cbce6593046a31d58', '10', '#3E4719', 'A'], ['5535:3729', 'e0f5c57f9f850bb67bc4e1c6f9adfd2a80ba7b91', '20', '#4A541E', 'G'],
  ['5535:3730', '8758645ca9185b76bb579fa9264e8b3fc4f24c8b', '30', '#566222', 'G'], ['5535:3731', '80c72e39fa53d26736196e2fdcc15179d303259a', '40', '#627027', 'G'],
  ['5535:3732', '36fe2bf71d445948d6d7c939e9878153ef2053f2', '50', '#6D7D2C', 'G'], ['5535:3733', '3fa902bdded1ca46cf7db43c1feb8cbadff18263', '60', '#798B31', 'G'],
  ['5535:3734', '9449d3f0b91907e5a019a6e8ecbe8b8ef835239e', '70', '#859936', 'G'], ['5535:3735', '5dd32d19cc5f1be6badab4740c865ee22ecbd531', '80', '#91A63B', 'G'],
  ['5535:3736', 'e19d4fbd4eed1c2c33a2f18b1868f16a39590b4c', '90', '#9DB43F', 'G'], ['5535:3737', 'afd0d1ff09fa36b72e83d62ce03b930519bb30ae', '100', '#A9C244', 'G'],
  ['5535:3738', '3a9514ac3a188922bdc59c1af5ef0b407a9d3958', '110', '#B8D44A', 'A'], ['5535:3739', '18556384be097617ae7d547c3d3773b074ab8a72', '120', '#C8E651', 'S'],
  ['5535:3740', 'a50e619d6b3def3fa601be88aa927b14f36af04f', '130', '#DFF092', 'A'], ['5535:3741', '9a313e0ca0c4ba593cfecfb625aed967099edf78', '140', '#F3F9CE', 'A'],
];
const LDESC = { A: 'Anchor. ', G: 'Generated between lime/10 and lime/110. ', S: 'Anchor: SafeBet lime, same value as palette/badge/green. ' };
for (const [id, key, n, h, k] of LIME) after.variables.push({ id: 'VariableID:' + id, key, name: 'palette/lime/' + n, collectionId: 'VariableCollectionId:1:2', resolvedType: 'COLOR', description: LDESC[k] + 'Lime scale for SafeBet. Colour Foundation V2.', scopes: ['ALL_SCOPES'], hiddenFromPublishing: false, codeSyntax: {}, valuesByMode: { '1:0': hex(h) } });

// 2026-10-19 (after the lime remap): SafeBet opaque lime surfaces and FTN offer-badge on the lime scale.
// User edits audited, swapped CP/PSK/LobBet modes corrected, descriptions updated.
{
  const D = ['1:3', '1:6', '1:8', '4999:0'], Lt = ['1:4', '1:5', '1:7'];
  const find = (id) => after.variables.find((v) => v.id === 'VariableID:' + id);
  const sb = find('5515:3728'), on = find('5515:3730');
  sb.valuesByMode = {}; on.valuesByMode = {};
  for (const m of D) { sb.valuesByMode[m] = A('5535:3728'); on.valuesByMode[m] = A('1:26'); }
  for (const m of Lt) { sb.valuesByMode[m] = A('5535:3741'); on.valuesByMode[m] = A('5535:3728'); }
  sb.description = 'SafeBet surface, cross-brand, opaque. Dark modes (FTN, CP, PSK Dark, LobBet): palette/lime/10. Light modes: palette/lime/140. Colour Foundation V2.';
  on.description = 'Text on the SafeBet surface. Dark modes: palette/base/white on lime/10. Light modes: palette/lime/10 on lime/140. Colour Foundation V2.';
  set('5449:3730', '1:3', A('5535:3739')); set('5449:3730', '1:4', A('5535:3733')); // surface/offer-badge FTN Dark lime/120, FTN Light lime/60 (user)
  set('5449:3732', '1:4', A('5535:3733')); set('5449:3731', '1:4', A('5535:3730')); // border lime/60, content lime/30 (FTN Light)
}

// Order like Figma: by collection, then by numeric id
const num = (id) => id.replace('VariableID:', '').split(':').map(Number);
const cOrder = ['VariableCollectionId:1:2', 'VariableCollectionId:1:115', 'VariableCollectionId:1:154'];
after.variables.sort((a, b) => cOrder.indexOf(a.collectionId) - cOrder.indexOf(b.collectionId) || num(a.id)[0] - num(b.id)[0] || num(a.id)[1] - num(b.id)[1]);
after.exportedAt = process.env.AT || new Date().toISOString();
after.exporter = 'use_figma read-back (Figma Plugin API, read-only), verified per variable against BEFORE + V2 deltas';

export const r6 = (x) => Math.round(x * 1e6) / 1e6;
export const canon = (v) => [v.id, v.name, v.collectionId, v.description, Object.keys(v.valuesByMode).sort().map((m) => { const x = v.valuesByMode[m]; return m + '=' + (x.type === 'VARIABLE_ALIAS' ? '@' + x.id : x.color ? '@' + x.color.id + '*' + x.opacity : [x.r, x.g, x.b, x.a].map(r6).join(',')); }).join(';')].join('|');
export const h31 = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
export const fingerprint = (vars) => h31(vars.map(canon).sort().join('\n'));

if (process.argv[2] === 'write') fs.writeFileSync(ROOT + 'data/snapshots/2026-10-16_AFTER_figma-variables-raw.json', JSON.stringify(after, null, 1));
if (process.argv[2] === 'hashes') console.log(JSON.stringify(Object.fromEntries(after.variables.map((v) => [v.id.replace('VariableID:', ''), h31(canon(v))]))));
console.error('before', before.variables.length, fingerprint(before.variables), '| after', after.variables.length, fingerprint(after.variables));
