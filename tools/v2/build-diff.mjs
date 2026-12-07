// Compares the V1 baseline (data/) with the implemented V2 library (data/v2/).
//
//   node tools/v2/build-diff.mjs
//
// Input:  data/nds-colour-tokens.json, data/semantic-audit.json          (V1)
//         data/v2/nds-colour-tokens.json, data/v2/semantic-audit.json    (V2)
//         tools/v2/changelog.json                                        (change IDs, reasons, extended checks)
// Output: data/v2/audit-diff.json and .js (window.NDS_V2_DIFF)
// Read-only: never talks to Figma.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../', import.meta.url));
const J = (p) => JSON.parse(readFileSync(R + p, 'utf8'));
const T1 = J('data/nds-colour-tokens.json'), T2 = J('data/v2/nds-colour-tokens.json');
const A1 = J('data/semantic-audit.json'), A2 = J('data/v2/semantic-audit.json');
const LOG = J('tools/v2/changelog.json');
const L = Object.fromEntries(A2.meta.contexts.map((c) => [c.id, c.label]));

// ---------- Variables ----------
const by1 = new Map(T1.variables.map((v) => [v.id, v])), by2 = new Map(T2.variables.map((v) => [v.id, v]));
const rawText = (x) => !x ? 'missing' : x.type === 'alias' ? `→ ${x.name}${x.opacity ? ` @ ${Math.round(x.opacity * 100)}%` : ''}` : 'literal';
const shown = (r) => r && !r.error ? { hex: r.hex, css: r.css } : null;
const match = (name, mode) => LOG.changes.find((c) => c.tokens.some((t) => {
  const [tn, tm] = t.split('@');
  return (tn.endsWith('/*') ? name.startsWith(tn.slice(0, -1)) : tn === name) && (!tm || tm === mode);
}));
const added = T2.variables.filter((v) => !by1.has(v.id)).map((v) => ({
  id: v.id, name: v.name, collection: v.collection, change: match(v.name, null)?.id || null, description: v.description,
  modes: v.modes.map((m) => ({ mode: m, raw: rawText(v.values[m]), after: shown(v.resolvedByMode[m]) })),
}));
const deleted = T1.variables.filter((v) => !by2.has(v.id)).map((v) => ({ id: v.id, name: v.name, collection: v.collection }));
const renamed = T1.variables.filter((v) => by2.has(v.id) && by2.get(v.id).name !== v.name).map((v) => ({ id: v.id, from: v.name, to: by2.get(v.id).name }));
const modified = [];
for (const v1 of T1.variables) {
  const v2 = by2.get(v1.id); if (!v2) continue;
  for (const m of v1.modes) {
    const a = JSON.stringify(v1.values[m]), b = JSON.stringify(v2.values[m]);
    if (a === b) continue;
    const c = match(v1.name, m);
    modified.push({ id: v1.id, name: v1.name, collection: v1.collection, mode: m, change: c?.id || null,
      beforeRaw: rawText(v1.values[m]), afterRaw: rawText(v2.values[m]), before: shown(v1.resolvedByMode[m]), after: shown(v2.resolvedByMode[m]), visual: shown(v1.resolvedByMode[m])?.css !== shown(v2.resolvedByMode[m])?.css });
  }
}
const unexpected = modified.filter((x) => !x.change).concat(added.filter((x) => !x.change));

// ---------- Audit regression (pairs present in both) ----------
const p1 = new Map(A1.pairs.map((p) => [p.id, p]));
const rows = [];
let checks = 0;
for (const pb of A2.pairs) {
  const pa = p1.get(pb.id); if (!pa) continue;
  pb.results.forEach((rb, i) => {
    checks++;
    const ra = pa.results[i];
    if (ra.bg === rb.bg && ra.fg === rb.fg && ra.ratio === rb.ratio && ra.status === rb.status) return;
    const okA = ra.status === 'pass' || (ra.status === 'context' && ra.pass), okB = rb.status === 'pass' || (rb.status === 'context' && rb.pass);
    const outcome = okA && !okB ? 'Regression' : !okA && okB ? 'Fixed' : !okB ? 'Still failing' : rb.ratio < ra.ratio ? 'Lower, still passes' : 'Improved';
    rows.push({ pair: pb.id, foreground: pb.foreground, background: pb.background, kind: pb.kind, ctx: rb.ctx, ctxLabel: L[rb.ctx],
      before: { fg: ra.fg, bg: ra.bg, ratio: ra.ratio, status: ra.status }, after: { fg: rb.fg, bg: rb.bg, ratio: rb.ratio, status: rb.status },
      requirement: pb.kind === 'non-text' ? 3 : 4.5, outcome });
  });
}
const failing = (A) => A.pairs.filter((p) => p1.has(p.id)).flatMap((p) => p.results.filter((r) => r.status === 'fail' || (r.status === 'context' && !r.pass))).length;
const count = (k) => rows.filter((r) => r.outcome === k).length;
const newPairs = A2.pairs.filter((p) => !p1.has(p.id)).map((p) => ({ id: p.id, foreground: p.foreground, background: p.background, kind: p.kind, pattern: p.pattern, patternLabel: p.patternLabel, minRatio: p.minRatio,
  results: p.results.map((r) => ({ ctx: r.ctx, ratio: r.ratio ?? null, pass: r.status === 'pass' || (r.status === 'context' && r.pass), estimates: r.estimates || null })) }));

// ---------- Findings ----------
const fkey = (f) => f.pairId || f.token;
const f1 = new Set(A1.findings.map(fkey)), f2 = new Set(A2.findings.map(fkey));
const brief = (f) => ({ id: f.id, key: fkey(f), title: f.background ? `${f.foreground} on ${f.background}` : f.token, severity: f.severity, pattern: f.patternLabel });
const findings = {
  before: A1.summary.findings, after: A2.summary.findings, beforeBySeverity: A1.summary.bySeverity, afterBySeverity: A2.summary.bySeverity,
  resolved: A1.findings.filter((f) => !f2.has(fkey(f))).map(brief),
  remaining: A2.findings.filter((f) => f1.has(fkey(f))).map(brief),
  new: A2.findings.filter((f) => !f1.has(fkey(f))).map(brief),
};

const diff = {
  meta: { builtAt: new Date().toISOString(), v1: { exportedAt: T1.meta.exportedAt, counts: T1.meta.counts, fingerprint: 1353698042 },
    v2: { exportedAt: T2.meta.exportedAt, counts: T2.meta.counts, fingerprint: 3011441303, version: T2.meta.version }, workingLog: LOG.workingLog },
  variables: { added, modified, deleted, renamed, unexpected: unexpected.length, modifiedVariables: new Set(modified.map((m) => m.id)).size },
  changes: LOG.changes.map((c) => ({ ...c, values: modified.filter((m) => m.change === c.id).length + added.filter((a) => a.change === c.id).length })),
  regression: { checks, changed: rows.length, fixed: count('Fixed'), improved: count('Improved'), regressions: count('Regression'), lower: count('Lower, still passes'), stillFailing: count('Still failing'),
    failingBefore: failing(A1), failingAfter: failing(A2), rows },
  newPairs, findings, extendedChecks: LOG.extendedChecks, onHold: LOG.onHold, proposalIssues: LOG.proposalIssues || {},
};
writeFileSync(R + 'data/v2/audit-diff.json', JSON.stringify(diff, null, 1) + '\n');
writeFileSync(R + 'data/v2/audit-diff.js', '// Generated by tools/v2/build-diff.mjs. Do not edit.\nwindow.NDS_V2_DIFF = ' + JSON.stringify(diff) + ';\n');
console.log(`Variables: +${added.length} added, ${diff.variables.modifiedVariables} modified (${modified.length} mode values), ${deleted.length} deleted, ${renamed.length} renamed, ${unexpected.length} unexpected`);
console.log(`Regression over ${checks} shared checks: ${rows.length} changed, ${diff.regression.fixed} fixed, ${diff.regression.improved} improved, ${diff.regression.regressions} regressions, ${diff.regression.lower} lower; failing ${diff.regression.failingBefore} -> ${diff.regression.failingAfter}`);
console.log(`Findings ${findings.before} -> ${findings.after}: ${findings.resolved.length} resolved, ${findings.remaining.length} remaining, ${findings.new.length} new (${findings.new.map((f) => f.key).join(', ')})`);
if (unexpected.length) { console.error('UNEXPECTED:', unexpected.map((u) => u.name + (u.mode ? '@' + u.mode : '')).join(', ')); process.exit(1); }
