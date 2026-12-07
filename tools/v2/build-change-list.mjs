// Master colour change list, V1 baseline → latest library (for dev and PO).
//
//   node tools/v2/build-change-list.mjs
//
// Input:  data/v2/audit-diff.json (run tools/v2/build-diff.mjs first), data/v2/nds-colour-tokens.json,
//         tools/v2/changelog.json
// Output: reports/v2/NDS_Colour_Changes_V1_to_Latest.csv (one row per variable and mode)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../', import.meta.url));
const J = (p) => JSON.parse(readFileSync(R + p, 'utf8'));
const D = J('data/v2/audit-diff.json'), T = J('data/v2/nds-colour-tokens.json'), LOG = J('tools/v2/changelog.json');
const KEY = new Map(T.variables.map((v) => [v.id, v.key]));
const reason = (id) => LOG.changes.find((c) => c.id === id)?.reason || '';
const strip = (s) => String(s || '').replace(/^→ /, '');
const hexA = (v) => (v ? (v.alpha < 1 ? `${v.hex} @ ${Math.round(v.alpha * 100)}%` : v.hex) : '');
const rows = [];
for (const a of D.variables.added) {
  const type = a.name.startsWith('palette/') ? 'New primitive' : 'New semantic token';
  for (const m of a.modes) rows.push([type, a.change, a.name, a.collection, m.mode, a.id, KEY.get(a.id), '', '', hexA(T.variables.find((v) => v.id === a.id).resolvedByMode[m.mode]), strip(m.raw), 'Yes (new)', reason(a.change)]);
}
for (const m of D.variables.modified) {
  const visual = m.before?.css !== m.after?.css;
  rows.push([visual ? 'Changed colour' : 'Changed alias only (same colour)', m.change, m.name, m.collection, m.mode, m.id, KEY.get(m.id), m.before?.hex || '', strip(m.beforeRaw), m.after?.hex || '', strip(m.afterRaw), visual ? 'Yes' : 'No', reason(m.change)]);
}
for (const [n, a] of [['FTN Light/mk-ako-card', 10], ['FTN Dark/mk-wc-ako-card', 20], ['FTN Light/mk-cas-cs-card', 25]])
  rows.push(['Changed paint style', 'STY-01', n, 'Paint style', n.split('/')[0], '', '', `#0125FF 0 → ${a}%`, 'literal gradient', `#5507DA 0 → ${a}%`, 'literal gradient', 'Yes', reason('STY-01')]);
rows.push(['Description only', 'DOC-01', 'palette/brand/casa-primary', 'Base', 'Base', 'VariableID:1:20', KEY.get('VariableID:1:20'), '#D2252A', 'literal', '#D2252A', 'literal', 'No', reason('DOC-01')]);
const ORDER = ['New primitive', 'New semantic token', 'Changed colour', 'Changed alias only (same colour)', 'Changed paint style', 'Description only'];
rows.sort((x, y) => ORDER.indexOf(x[0]) - ORDER.indexOf(y[0]) || x[2].localeCompare(y[2], 'en', { numeric: true }) || x[4].localeCompare(y[4]));
const head = ['Change type', 'Change ID', 'Token', 'Collection', 'Mode', 'Variable ID', 'Variable key', 'V1 HEX', 'V1 alias', 'Latest HEX', 'Latest alias', 'Visible change', 'Reason'];
const csv = [head, ...rows].map((r) => r.map((c) => `"${String(c ?? '').replace(/"/g, '""')}"`).join(',')).join('\n') + '\n';
mkdirSync(R + 'reports/v2', { recursive: true });
writeFileSync(R + 'reports/v2/NDS_Colour_Changes_V1_to_Latest.csv', csv);
const n = (t) => rows.filter((r) => r[0] === t).length;
console.log(`rows ${rows.length}: ${ORDER.map((t) => `${t} ${n(t)}`).join(' · ')}`);
console.log(`library ${D.meta.v1.counts.total} → ${D.meta.v2.counts.total} colour variables, fingerprint ${D.meta.v2.fingerprint}`);
