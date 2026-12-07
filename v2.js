/* Colour Foundation V2 (read-only).
   Implemented: V1 baseline vs the V2 library as implemented in Figma on 2026-10-16.
     Data: window.NDS_V2_DIFF (data/v2/audit-diff.js), built by tools/v2/build-diff.mjs.
   Proposal tabs: CURRENT (V1 Figma), PREVIOUS (2026-10-15 proposal, FIX-01 to FIX-18) and V2.
     Data: window.NDS_V2 (data/foundation-v2.js), built by tools/v2/build-v2.mjs.
   Nothing here writes to Figma; review decisions and what-if previews stay in this browser. */
(function () {
  'use strict';
  const V = window.NDS_V2;
  const X = window.NDS_V2_DIFF;
  const PZ = window.NDS_V2_PROPOSALS;
  const DECISIONS_KEY = 'nds-colour-explorer.v2-decisions.v1';
  const STATUSES = ['KEEP PREVIOUS FIX', 'REVISE FIX', 'REPLACE WITH V2 SOLUTION', 'DESIGN DECISION REQUIRED', 'DEFER', 'REJECT'];
  const REVIEW = ['Not reviewed', 'Approved', 'Approved with changes', 'Rejected', 'Needs more evidence'];
  const SCN = { current: 'Current', previous: 'Previous', v2: 'V2' };
  let A, esc, $, $$;
  const URL_TAB = new URLSearchParams(location.search).get('v2tab');
  const st = { tab: URL_TAB || (X ? 'implemented' : 'overview'), vfilter: 'all', outcome: '', vsearch: '', status: '', group: '', confidence: '', search: '', sev: '', only: 'changed', kind: '', selected: null };

  const store = {
    get() { try { return JSON.parse(localStorage.getItem(DECISIONS_KEY) || '{}'); } catch { return {}; } },
    set(v) { try { localStorage.setItem(DECISIONS_KEY, JSON.stringify(v)); } catch { /* storage unavailable */ } },
  };
  const statusClass = (s) => ({ 'KEEP PREVIOUS FIX': 'keep', 'REVISE FIX': 'revise', 'REPLACE WITH V2 SOLUTION': 'replace', 'DESIGN DECISION REQUIRED': 'decide', DEFER: 'defer', REJECT: 'reject' }[s] || 'defer');
  const pill = (s) => `<span class="v2-status ${statusClass(s)}">${esc(s)}</span>`;
  const hexOf = (s) => (String(s || '').match(/#[0-9A-Fa-f]{6}/) || [])[0];
  const sw = (hex, title) => hex ? `<span class="sw sw-sm" title="${esc(title || hex)}"><i style="background:${hex}"></i></span>` : '';
  const tile = (bg, fg, kind) => {
    const b = hexOf(bg), f = hexOf(fg); if (!b || !f) return '<span class="sa-tile">?</span>';
    const fa = String(fg).includes('@') ? Number(String(fg).split('@')[1]) : 1;
    const ba = String(bg).includes('@') ? Number(String(bg).split('@')[1]) : 1;
    const inner = kind === 'non-text' ? `<i class="sa-ui" style="background:${f};opacity:${fa}"></i>` : `<b style="color:${f};opacity:${fa}">Aa</b>`;
    return `<span class="sa-tile" style="background:${ba < 1 ? `linear-gradient(${hexA(b, ba)},${hexA(b, ba)}),var(--checker)` : b}">${inner}</span>`;
  };
  const hexA = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)},${a})`;
  const ratioCell = (o, kind) => o ? `<span class="v2-ratio ${o.pass ? 'pass' : 'fail'}">${Number(o.r).toFixed(2)}${o.context ? '<sup title="Translucent background: estimate">*</sup>' : ''}</span>` : '';

  // ---------- Client-side resolver for what-if previews ----------
  function resolveTok(name, ctx, sc) {
    const k = `${name}|${ctx}`; const ov = sc.tokens?.[k];
    if (ov) {
      if (ov.startsWith('#')) return { hex: ov.toUpperCase(), alpha: 1, chain: [name, 'literal ' + ov] };
      const hex = sc.newPalette?.[ov] || sc.palette?.[ov] || A.BY_NAME.get(ov)?.resolvedByMode.Base.hex;
      return { hex, alpha: 1, chain: [name, ov] };
    }
    const v = A.BY_NAME.get(name); const b = v.collection === 'Base' ? v.resolvedByMode.Base : v.resolvedByContext[ctx];
    const last = b.chain[b.chain.length - 1];
    if (sc.palette?.[last]) return { hex: sc.palette[last], alpha: b.alpha, chain: [...b.chain.slice(0, -1), last + ' (aligned)'] };
    return { hex: b.hex, alpha: b.alpha, chain: b.chain };
  }
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const lum = (h) => { const [r, g, b] = rgb(h).map(lin); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const overHex = (t, a, u) => '#' + rgb(t).map((c, i) => Math.round(c * a + rgb(u)[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
  function evalPair(p, ctx, sc) {
    const bg = resolveTok(p.background, ctx, sc), fg = resolveTok(p.foreground, ctx, sc); const th = p.kind === 'non-text' ? 3 : 4.5;
    if (bg.alpha < 1) {
      const r = Math.min(...['color/surface/primary', 'color/background/base'].map((n) => { const b = overHex(bg.hex, bg.alpha, resolveTok(n, ctx, sc).hex); return ratio(fg.alpha < 1 ? overHex(fg.hex, fg.alpha, b) : fg.hex, b); }));
      return { r: Math.floor(r * 100) / 100, pass: r >= th, context: true };
    }
    const r = ratio(fg.alpha < 1 ? overHex(fg.hex, fg.alpha, bg.hex) : fg.hex, bg.hex);
    return { r: Math.floor(r * 100) / 100, pass: r >= th };
  }
  const V2SC = () => ({ tokens: V.scenarioDefs.v2, palette: V.scenarioDefs.v2Palette, newPalette: V.scenarioDefs.newPalette });

  // ---------- Rendering ----------
  const TABS = [['implemented', 'Implemented'], ['proposals', 'V2.1 proposals'], ['overview', 'Proposal'], ['fixes', 'Fixes'], ['palette', 'Palette + Violet'], ['brand', 'Brand colours'], ['regression', 'Proposal regression'], ['impact', 'Token impact'], ['whatif', 'What-if'], ['issues', 'New issues']];
  function shell() {
    const tabs = `<div class="seg" role="group" aria-label="V2 sections">${TABS.filter(([k]) => (k !== 'implemented' || X) && (k !== 'proposals' || PZ)).map(([k, l]) => `<button type="button" data-v2-tab="${k}" aria-pressed="${st.tab === k}">${l}</button>`).join('')}</div>`;
    if (st.tab === 'proposals') {
      const bad = (r) => r.status === 'fail' || (r.status === 'context' && !r.pass);
      const tierOf = { 'Confirmed pairing': 'T1', 'Strong candidate': 'T2', 'Needs design review': 'T3' };
      const by = { T1: 0, T2: 0, T3: 0 };
      if (A.dataVersion !== 'v1') window.NDS_AUDIT.pairs.forEach((p) => { by[tierOf[p.classification]] += p.results.filter(bad).length; });
      return `<div class="sa-head"><div><h2 class="sa-title">V2.1 proposals: the remaining failing checks</h2>
        <p class="hint">Proposal only, nothing here changes Figma. Each option was simulated on the latest library (tools/v2/crossimpact.mjs, built ${esc(PZ.builtAt.slice(0, 10))}): all 66 audited pairings re-checked in 7 modes, plus every changed token on the 7 page surfaces. Results are weighted by pairing strength: T1 Confirmed, T2 Strong candidate, T3 Needs design review, T4 not a semantic pairing (tie-breaker only). An option that breaks a stronger tier than it fixes is rejected.</p></div>${tabs}</div>
        <div class="sa-cards">
          <div class="sa-card static"><span class="sa-n">${PZ.baselineFailing}</span><span class="sa-l">Failing checks now</span><span class="sa-s">of ${PZ.baselineChecks} (66 pairings × 7 modes)</span></div>
          ${A.dataVersion !== 'v1' ? ['T1', 'T2', 'T3'].map((t) => `<div class="sa-card static"><span class="sa-n">${by[t]}</span><span class="sa-l">${t} ${({ T1: 'Confirmed', T2: 'Strong', T3: 'Review' })[t]}</span><span class="sa-s">failing checks in this tier</span></div>`).join('') : '<div class="sa-card static"><span class="sa-l">Switch to V2 library</span><span class="sa-s">tier counts use the loaded audit</span></div>'}
          <div class="sa-card static"><span class="sa-n">${PZ.proposals.filter((p) => /^Recommended/.test(p.status)).length}</span><span class="sa-l">Open recommendations</span><span class="sa-s">${PZ.proposals.filter((p) => p.status === 'On hold').length} on hold · ${PZ.proposals.filter((p) => /mplemented/.test(p.status)).length} implemented or partly</span></div>
        </div>
        <div id="v2-body"></div>`;
    }
    if (st.tab === 'implemented') {
      const r = X.regression, vv = X.variables, f = X.findings;
      return `<div class="sa-head"><div><h2 class="sa-title">Colour Foundation V2: implemented</h2>
        <p class="hint">V1 baseline (exported ${X.meta.v1.exportedAt.slice(0, 10)}, ${X.meta.v1.counts.total} variables) compared with the V2 library as written to Figma and read back on ${X.meta.v2.version.date} (${X.meta.v2.counts.total} variables, fingerprint ${X.meta.v2.fingerprint}). Both are run through the same audit. The library is not published yet. <a href="${esc(X.meta.workingLog)}" target="_blank" rel="noopener">Figma Working Log</a></p></div>${tabs}</div>
        <div class="sa-cards">
          <div class="sa-card static"><span class="sa-n">${X.meta.v1.counts.total} → ${X.meta.v2.counts.total}</span><span class="sa-l">Colour variables</span><span class="sa-s">+${vv.added.length} new · ${vv.deleted.length} deleted · ${vv.renamed.length} renamed</span></div>
          <div class="sa-card static"><span class="sa-n">${vv.modified.length}</span><span class="sa-l">Mode values changed</span><span class="sa-s">in ${vv.modifiedVariables} variables · ${vv.unexpected} unexpected</span></div>
          <div class="sa-card static"><span class="sa-n" style="color:var(--${r.regressions ? 'red' : 'green'})">${r.regressions}</span><span class="sa-l">Regressions</span><span class="sa-s">${r.fixed} fixed · ${r.improved} improved of ${r.checks} checks</span></div>
          <div class="sa-card static"><span class="sa-n">${r.failingBefore} → ${r.failingAfter}</span><span class="sa-l">Failing checks</span><span class="sa-s">62 shared pairings × 7 modes</span></div>
          <div class="sa-card static"><span class="sa-n">${f.before} → ${f.after}</span><span class="sa-l">Audit findings</span><span class="sa-s">${f.resolved.length} resolved · ${f.new.length} new (SafeBet)</span></div>
        </div>
        <div id="v2-body"></div>`;
    }
    const s = V.regression.scenarios;
    const by = V.fixes.reduce((o, f) => ((o[f.status] = (o[f.status] || 0) + 1), o), {});
    return `<div class="sa-head"><div><h2 class="sa-title">Colour Foundation V2: proposal</h2>
      <p class="hint">The proposal that led to V2 (kept for reference). Compares the V1 Figma variables (fingerprint ${V.meta.figmaFingerprint}, exported ${V.meta.figmaExportedAt.slice(0, 10)}) with the 2026-10-15 proposal (FIX-01 to FIX-18) and the V2 proposal. See Implemented for what was actually written to Figma.</p></div>
      ${tabs}</div>
      <div class="sa-cards">
        <div class="sa-card static"><span class="sa-n">${s.current.failing}</span><span class="sa-l">Failing checks: current</span><span class="sa-s">of ${s.current.checks} (62 pairings × 7 modes)</span></div>
        <div class="sa-card static"><span class="sa-n">${s.previous.failing}</span><span class="sa-l">After previous proposal</span><span class="sa-s">fixes ${V.regression.currentToPrevious.fixed}, breaks ${V.regression.currentToPrevious.broke.length}</span></div>
        <div class="sa-card static"><span class="sa-n">${s.v2.failing}</span><span class="sa-l">After V2</span><span class="sa-s">fixes ${V.regression.currentToV2.fixed}, breaks ${V.regression.currentToV2.broke.length}</span></div>
        <div class="sa-card static"><span class="sa-n">${V.fixes.length}</span><span class="sa-l">Fixes re-evaluated</span><span class="sa-s">${Object.entries(by).map(([k, n]) => `${n} ${k.toLowerCase()}`).join(' · ')}</span></div>
        <div class="sa-card static"><span class="sa-n">${V.newIssues.length}</span><span class="sa-l">New V2 issues</span><span class="sa-s">brand alignment and violet</span></div>
      </div>
      <div id="v2-body"></div>`;
  }
  // ---------- Implemented (V1 vs V2 library) ----------
  const OUT = { Fixed: 'keep', Improved: 'revise', Regression: 'reject', 'Lower, still passes': 'decide', 'Still failing': 'reject', 'No regression': 'keep', Residual: 'decide', Risk: 'decide' };
  const outPill = (o) => `<span class="v2-status ${OUT[o] || 'defer'}">${esc(o)}</span>`;
  const valCell = (v, raw) => v ? `${sw(v.hex, v.css)} <span class="mono">${esc(v.css)}</span><div class="mono muted" style="font-size:10.5px">${esc(raw)}</div>` : `<span class="muted">${esc(raw)}</span>`;
  const r2 = (x) => (x == null ? 'n/a' : Number(x).toFixed(2));
  const pairTile = (fg, bg, kind) => tile(String(bg), String(fg), kind);
  function proposalsView() {
    const res = Object.fromEntries(PZ.results.map((r) => [r.id, r]));
    const STC = { Recommended: 'keep', 'Recommended after usage scan': 'revise', 'Partly implemented': 'replace', Implemented: 'keep', 'On hold': 'decide' };
    const tierCells = (r) => ['T1', 'T2', 'T3', 'T4'].map((t) => { const x = r.tiers[t]; const cls = x.broken ? 'fail' : x.fixed ? 'pass' : ''; return `<td><span class="v2-ratio ${cls}">+${x.fixed} / −${x.broken}</span>${x.worse ? `<div class="muted" style="font-size:10.5px">${x.worse} worse, still pass</div>` : ''}</td>`; }).join('');
    const card = (p) => {
      const r = p.recommended && res[p.recommended];
      return `<section class="v2-panel"><h3><span class="mono">${esc(p.id)}</span> ${esc(p.title)} <span class="tag">${esc(p.tier)}</span> <span class="tag">${esc(p.type)}</span> <span class="v2-status ${STC[p.status] || 'defer'}">${esc(p.status)}</span></h3>
        <p class="muted mono" style="font-size:11.5px">${esc(p.pairs)} · ${p.checks} failing check(s) addressed</p>
        <p>${esc(p.recommendation)}</p>
        ${r ? `<table class="data-table"><thead><tr><th>Cross-impact of ${esc(p.recommended)}</th><th>T1 Confirmed</th><th>T2 Strong</th><th>T3 Review</th><th>T4 Unlinked</th></tr></thead><tbody><tr><td>${esc(r.title)}</td>${tierCells(r)}</tr></tbody></table>` : ''}
        ${p.rejected.map((id) => res[id]).filter(Boolean).map((x) => `<p style="margin-top:8px"><span class="v2-status reject">Rejected ${esc(x.id)}</span> ${esc(x.title)}: ${['T1', 'T2', 'T3', 'T4'].filter((t) => x.tiers[t].broken).map((t) => `${t} −${x.tiers[t].broken}`).join(', ') || 'makes checks worse'}${x.rows.filter((y) => y.outcome === 'broken').slice(0, 2).map((y) => ` · ${esc(y.pair)} ${esc(y.ctx)} ${y.before} → ${y.after}`).join('')}</p>`).join('')}
      </section>`;
    };
    const pr = (n) => PZ.proposals.filter((p) => p.priority === n);
    return `<h3 class="sa-title" style="font-size:17px;margin:4px 0 8px">Priority 1 · Confirmed and strong pairings</h3>${pr(1).map(card).join('')}
      <h3 class="sa-title" style="font-size:17px;margin:14px 0 8px">Priority 2 · Low priority (T3)</h3>${pr(2).map(card).join('')}
      <section class="v2-panel"><h3>Cross-impact matrix (every simulated option)</h3>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Option</th><th>Change</th><th>T1 Confirmed</th><th>T2 Strong</th><th>T3 Review</th><th>T4 Unlinked</th><th>Decision</th></tr></thead><tbody>
        ${PZ.results.map((r) => { const rej = PZ.proposals.some((p) => p.rejected.includes(r.id)); const rec = PZ.proposals.find((p) => p.recommended === r.id); return `<tr><td class="mono"><strong>${esc(r.id)}</strong></td><td>${esc(r.title)}</td>${tierCells(r)}<td>${rej ? '<span class="v2-status reject">Rejected</span>' : rec ? `<span class="v2-status ${STC[rec.status] || 'keep'}">${esc(rec.status)}</span>` : '<span class="v2-status defer">Optional</span>'}</td></tr>`; }).join('')}
        </tbody></table></div><p class="hint">+ fixed / − broken checks per tier. T4 counts only the 7 page surfaces and real text tokens.</p></section>`;
  }
  function implemented() {
    const vv = X.variables, R = X.regression, q = st.vsearch.toLowerCase();
    const added = vv.added.flatMap((a) => a.modes.map((m, i) => ({ ...a, mode: m.mode, afterRaw: m.raw, after: m.after, beforeRaw: i === 0 ? 'new variable' : '', before: null, isNew: true })));
    const all = [...vv.modified.map((m) => ({ ...m, isNew: false })), ...added]
      .filter((x) => (st.vfilter === 'all' || (st.vfilter === 'added') === x.isNew) && (!q || [x.name, x.change, x.mode, x.afterRaw, x.beforeRaw].some((t) => String(t || '').toLowerCase().includes(q))));
    const rows = R.rows.filter((x) => !st.outcome || x.outcome === st.outcome);
    const ctxLabel = Object.fromEntries(A.CONTEXTS.map((c) => [c.id, c.label]));
    return `<div class="v2-grid">
      <section class="v2-panel"><h3>Change log</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Change</th><th>Approval</th><th>Values</th><th>Reason</th></tr></thead><tbody>
        ${X.changes.map((c) => `<tr><td class="mono"><strong>${esc(c.id)}</strong></td><td>${esc(c.title)}</td><td class="mono">${esc(c.approval)}</td><td>${esc(c.valuesLabel ?? c.values)}</td><td class="desc">${esc(c.reason)}</td></tr>`).join('')}
      </tbody></table></div></section>
      <section class="v2-panel"><h3>Open and on hold</h3><table class="data-table"><tbody>
        ${X.onHold.map((h) => `<tr><td class="mono"><strong>${esc(h.id)}</strong></td><td>${esc(h.title)}<div class="muted" style="font-size:11px">${esc(h.note)}</div></td><td><span class="v2-status decide">${esc(h.status)}</span></td></tr>`).join('')}
      </tbody></table></section></div>

      <section class="v2-panel"><h3>Variable changes <a class="btn btn-small" style="margin-left:8px" href="reports/v2/NDS_Colour_Changes_V1_to_Latest.csv" download>Download change list (CSV)</a></h3>
        <p class="hint">Master list for dev and PO: one row per variable and mode, with variable IDs and keys. Rebuild with node tools/v2/build-change-list.mjs.</p>
        <div class="toolbar"><label class="field grow"><span>Search</span><input type="search" id="v2-vsearch" value="${esc(st.vsearch)}" placeholder="Token, change ID, mode or alias"></label>
          <label class="field"><span>Show</span><select id="v2-vfilter"><option value="all"${st.vfilter === 'all' ? ' selected' : ''}>All changes</option><option value="modified"${st.vfilter === 'modified' ? ' selected' : ''}>Changed values (${vv.modified.length})</option><option value="added"${st.vfilter === 'added' ? ' selected' : ''}>New variables (${vv.added.length})</option></select></label>
          <span class="result-count">${all.length} row(s)</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Change</th><th>Token</th><th>Collection</th><th>Mode</th><th>V1</th><th>V2</th><th class="no-print"></th></tr></thead><tbody>
        ${all.map((x) => `<tr><td class="mono"><strong>${esc(x.change || '?')}</strong></td><td class="mono">${esc(x.name)}${x.isNew ? ' <span class="tag">new</span>' : x.visual === false ? ' <span class="tag">same colour</span>' : ''}</td><td><span class="tag tag-${esc(x.collection)}">${esc(x.collection)}</span></td><td>${esc(x.mode)}</td>
          <td>${x.isNew ? `<span class="muted">${esc(x.beforeRaw)}</span>` : valCell(x.before, x.beforeRaw)}</td><td>${valCell(x.after, x.afterRaw)}</td>
          <td class="no-print">${A.cmtButton(`data-v2-tok="${esc(x.id)}"`, A.D.involving(x.id), x.name)}</td></tr>`).join('')}
        </tbody></table></div></section>

      <section class="v2-panel"><h3>Regression: every changed result</h3>
        <p class="hint">${R.changed} of ${R.checks} checks changed between V1 and V2: ${R.fixed} fixed, ${R.improved} improved, ${R.regressions} regressions, ${R.lower} lower but still passing. Ratios compared unrounded, shown truncated.</p>
        <div class="toolbar"><label class="field"><span>Outcome</span><select id="v2-outcome"><option value="">All</option>${['Fixed', 'Improved', 'Regression', 'Lower, still passes', 'Still failing'].map((o) => `<option${st.outcome === o ? ' selected' : ''}>${o}</option>`).join('')}</select></label><span class="result-count">${rows.length} result(s)</span></div>
        <div class="table-wrap"><table class="data-table"><thead><tr><th>Pair</th><th>Foreground on background</th><th>Brand / theme</th><th>V1</th><th>V2</th><th>Req.</th><th>Outcome</th></tr></thead><tbody>
        ${rows.map((x) => `<tr><td class="mono">${esc(x.pair)}</td><td><span class="mono">${esc(x.foreground)}</span><div class="muted sa-on">on <span class="mono">${esc(x.background)}</span></div></td><td>${esc(x.ctxLabel)}</td>
          <td>${pairTile(x.before.fg, x.before.bg, x.kind)} <span class="v2-ratio ${x.before.status === 'pass' ? 'pass' : 'fail'}">${r2(x.before.ratio)}</span><div class="mono muted" style="font-size:10.5px">${esc(x.before.fg)} on ${esc(x.before.bg)}</div></td>
          <td>${pairTile(x.after.fg, x.after.bg, x.kind)} <span class="v2-ratio ${x.after.status === 'pass' ? 'pass' : 'fail'}">${r2(x.after.ratio)}</span><div class="mono muted" style="font-size:10.5px">${esc(x.after.fg)} on ${esc(x.after.bg)}</div></td>
          <td>${x.requirement}:1</td><td>${outPill(x.outcome)}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No results for this outcome.</td></tr>'}
        </tbody></table></div></section>

      <div class="v2-grid">
      <section class="v2-panel"><h3>New pairings in V2 (SafeBet)</h3>
        <p class="hint">surface/safebet is translucent (20% Dark, 30% Light), so these are estimated over background/base and surface/primary; the lower estimate counts.</p>
        <table class="data-table"><thead><tr><th>Pair</th><th>Foreground on background</th>${A.CONTEXTS.map((c) => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>
        ${X.newPairs.map((p) => `<tr><td class="mono">${esc(p.id)}</td><td><span class="mono">${esc(p.foreground)}</span><div class="muted sa-on">on <span class="mono">${esc(p.background)}</span></div></td>
          ${p.results.map((r) => { const v = r.ratio ?? (r.estimates ? Math.min(...r.estimates.map((e) => e.ratio)) : null); return `<td><span class="v2-ratio ${r.pass ? 'pass' : 'fail'}">${r2(v)}</span>${r.estimates ? '<sup title="Translucent background: lowest estimate">*</sup>' : ''}</td>`; }).join('')}</tr>`).join('')}
        </tbody></table></section>
      <section class="v2-panel"><h3>Audit findings ${X.findings.before} → ${X.findings.after}</h3>
        <p><strong>Resolved (${X.findings.resolved.length})</strong></p><ul class="v2-list">${X.findings.resolved.map((f) => `<li><span class="mono">${esc(f.title)}</span> <span class="muted">${esc(f.severity)} · ${esc(f.pattern)}</span></li>`).join('')}</ul>
        <p><strong>New (${X.findings.new.length})</strong></p><ul class="v2-list">${X.findings.new.map((f) => `<li><span class="mono">${esc(f.title)}</span> <span class="muted">${esc(f.severity)} · ${esc(f.pattern)}</span></li>`).join('')}</ul>
        <p><strong>Remaining (${X.findings.remaining.length})</strong> <span class="muted">outside this change set; see Pairing Audit</span></p><ul class="v2-list">${X.findings.remaining.map((f) => `<li><span class="mono">${esc(f.title)}</span> <span class="muted">${esc(f.severity)}</span></li>`).join('')}</ul>
      </section></div>

      <section class="v2-panel"><h3>Checks outside the audited pairings</h3><div class="table-wrap"><table class="data-table"><thead><tr><th>Check</th><th>V1</th><th>V2</th><th>Req.</th><th>Outcome</th><th>Note</th></tr></thead><tbody>
        ${X.extendedChecks.map(([c, b, a, req, o, n]) => `<tr><td>${esc(c)}</td><td class="mono">${esc(b)}</td><td class="mono">${esc(a)}</td><td>${esc(req)}</td><td>${outPill(o)}</td><td class="desc">${esc(n)}</td></tr>`).join('')}
      </tbody></table></div></section>`;
  }
  function render() {
    if (!V && !X) { $('#v2-main').innerHTML = '<p class="empty">V2 data not found. Run <code>node tools/v2/build-v2.mjs</code>.</p>'; return; }
    $('#v2-main').innerHTML = shell();
    $$('[data-v2-tab]').forEach((b) => b.addEventListener('click', () => { st.tab = b.dataset.v2Tab; render(); }));
    const body = $('#v2-body');
    body.innerHTML = ({ implemented, proposals: proposalsView, overview, fixes: fixesView, palette, brand, regression, impact, whatif, issues })[st.tab]();
    bind(body);
    if (st.selected && !$('#v2-detail').hidden) detail(st.selected);
  }
  function overview() {
    const s = V.regression;
    return `<div class="v2-grid">
      <section class="v2-panel"><h3>What V2 changes compared with yesterday</h3>
        <ul class="v2-list">
          <li><strong>Fortuna 2026 has no blue.</strong> FTN Light accents move from <code>ftn-secondary</code> (#0125FF) to Electric Violet <code>palette/violet/40</code> (#5507DA): FIX-02, FIX-16 and V2-01. FTN Dark keeps Fortuna Yellow.</li>
          <li><strong>CP Dark keeps a yellow accent but becomes Casa yellow.</strong> New primitive <code>palette/brand/casa-yellow</code> #FFEC00 from the Casa guide replaces the Fortuna alias: FIX-17.</li>
          <li><strong>Casa Red stays at #D2252A.</strong> Aligning to the official #ED1C24 breaks 10 text checks (white 5.20 to 4.38): V2-02.</li>
          <li><strong>New Violet scale</strong> (14 steps, OKLCH) with Electric Violet and Dark Violet kept exactly at steps 40 and 10.</li>
          <li><strong>Usage rules re-verified</strong> in all 7 modes; FIX-10 revised for the official Fortuna CTA; FIX-12 and FIX-14 deferred pending usage scans.</li>
        </ul></section>
      <section class="v2-panel"><h3>Regression</h3>
        <p>Previous to V2: ${s.previousToV2.changed} ratio changes, ${s.previousToV2.fixed.length} newly fixed, ${s.previousToV2.broke.length} broken.</p>
        <p>PSK Palatinate alignment on top of V2 (optional, V2-03): ${s.pskAlignmentOnTopOfV2.changed} ratio changes, ${s.pskAlignmentOnTopOfV2.broke.length} broken.</p>
        <p>${s.remainingInV2.length} checks still fail in V2, all accounted for: usage rules (pairings that should not be used), WCAG-exempt disabled text, translucent overlays (context-dependent) and the FIX-18 live-indicator decision. See Regression with "Failing in V2".</p></section>
      <section class="v2-panel"><h3>Sources</h3><table class="data-table"><tbody>${V.sources.map((x) => `<tr><td><strong>${esc(x.brand)}</strong></td><td>${esc(x.file)}</td><td class="muted">${esc(x.pages)}</td></tr>`).join('')}</tbody></table>
        <p class="hint" style="margin-top:8px">Figma variables are the source for current values. The previous proposal is read from the 2026-10-15 audit. Brand values were read from the toolkits above.</p></section>
    </div>`;
  }
  function decisionOf(id) { return store.get()[id]?.review || 'Not reviewed'; }
  function fixesView() {
    const q = st.search.toLowerCase();
    const rows = V.fixes.filter((f) => (!st.status || f.status === st.status) && (!st.group || f.group === st.group) && (!st.confidence || f.confidence === st.confidence)
      && (!q || [f.id, f.title, f.token, f.reason].some((x) => String(x).toLowerCase().includes(q))));
    return `<div class="toolbar">
      <label class="field grow"><span>Search</span><input type="search" id="v2-search" value="${esc(st.search)}" placeholder="Fix ID, token or text"></label>
      <label class="field"><span>Group</span><select id="v2-group"><option value="">All</option><option value="A"${st.group === 'A' ? ' selected' : ''}>A. Alias / value</option><option value="B"${st.group === 'B' ? ' selected' : ''}>B. Usage rules</option><option value="C"${st.group === 'C' ? ' selected' : ''}>C. Design decisions</option></select></label>
      <label class="field"><span>V2 status</span><select id="v2-status"><option value="">All</option>${STATUSES.map((x) => `<option${st.status === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
      <label class="field"><span>Confidence</span><select id="v2-conf"><option value="">All</option>${['High', 'Medium', 'Low'].map((x) => `<option${st.confidence === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label>
      <span class="result-count">${rows.length} of ${V.fixes.length}</span></div>
      <div class="table-wrap"><table class="data-table v2-fixes"><thead><tr><th>Fix</th><th>Semantic token</th><th>Brand / theme</th><th>Current</th><th>Previous</th><th>V2</th><th>Contrast (current / previous / V2)</th><th>V2 status</th><th>Confidence</th><th>Review decision</th><th class="no-print"></th></tr></thead><tbody>
      ${rows.map((f) => { const c = f.checks[0]; return `<tr data-v2-fix="${f.id}">
        <td><strong class="mono">${f.id}</strong><div>${esc(f.title)}</div><span class="tag">${f.group}. ${({ A: 'Alias / value', B: 'Usage rule', C: 'Design decision' })[f.group]}</span></td>
        <td class="mono" style="font-size:11px">${esc(f.token)}<div class="muted">${esc(f.collection)}</div></td><td>${esc(f.modes)}</td>
        <td class="mono v2-val">${sw(hexOf(f.current))} ${esc(f.current)}</td><td class="mono v2-val">${sw(hexOf(f.previous))} ${esc(f.previous)}</td><td class="mono v2-val">${sw(hexOf(f.v2))} ${esc(f.v2)}</td>
        <td>${c ? `<div class="muted" style="font-size:11px">${esc(c.label)}</div>${ratioCell(c.current, c.kind)} → ${ratioCell(c.previous, c.kind)} → ${ratioCell(c.v2, c.kind)}` : ''}</td>
        <td>${pill(f.status)}</td><td>${esc(f.confidence)}</td>
        <td><select data-v2-review="${f.id}" aria-label="Review decision for ${f.id}">${REVIEW.map((x) => `<option${decisionOf(f.id) === x ? ' selected' : ''}>${x}</option>`).join('')}</select></td>
        <td class="no-print">${A.cmtButton(`data-v2-cmt="${f.id}"`, A.D.forKey('proposal:' + f.id), f.id)}</td></tr>`; }).join('')}
      </tbody></table></div>`;
  }
  function detail(id) {
    const f = V.fixes.find((x) => x.id === id) || V.newIssues.find((x) => x.id === id); if (!f) return;
    st.selected = id; const d = $('#v2-detail'); d.hidden = false;
    const isFix = !!f.checks;
    d.innerHTML = `<button type="button" class="btn btn-small close" aria-label="Close">Close</button>
      <div class="dp-kind">${isFix ? `Group ${f.group} · ${esc(f.collection)} · ${esc(f.modes)}` : `New V2 issue · ${esc(f.severity)}`}</div>
      <h3>${esc(f.id)} ${esc(f.title)}</h3>
      <p>${pill(f.status)} ${isFix ? `<span class="tag">Confidence ${esc(f.confidence)}</span>` : ''}</p>
      ${isFix ? `<dl><dt>Token</dt><dd class="mono">${esc(f.token)}</dd><dt>Current</dt><dd class="mono">${esc(f.current)}</dd><dt>Previous</dt><dd class="mono">${esc(f.previous)}</dd><dt>V2</dt><dd class="mono">${esc(f.v2)}</dd></dl>` : ''}
      <h4>Reason</h4><p>${esc(f.reason || f.detail)}</p>
      ${isFix ? `<h4>Potential impact</h4><p>${esc(f.impact)}</p>
      <h4>Contrast by mode</h4>
      <table class="data-table v2-checks"><thead><tr><th>Mode / pairing</th><th>Current</th><th>Previous</th><th>V2</th></tr></thead><tbody>
      ${f.checks.map((c) => `<tr><td><strong>${esc(c.label)}</strong><div class="mono muted" style="font-size:10.5px">${esc(c.pair)}</div></td>
        ${['current', 'previous', 'v2'].map((k) => `<td>${tile(c[k].bg, c[k].fg, c.kind)}<div>${ratioCell(c[k], c.kind)}</div><div class="mono muted" style="font-size:10px">${esc(c[k].fg)} on ${esc(c[k].bg)}</div></td>`).join('')}</tr>`).join('')}
      </tbody></table>
      <h4>Alias chain (first mode)</h4><div class="v2-chains"><div><div class="muted">Current</div><ol class="chain">${(f.checks[0].current.fgChain || []).map((n) => `<li>${esc(n)}</li>`).join('')}</ol></div><div><div class="muted">V2</div><ol class="chain">${(f.checks[0].v2.fgChain || []).map((n) => `<li>${esc(n)}</li>`).join('')}</ol></div></div>` : ''}
      <p class="sa-actions" style="margin-top:14px"><button type="button" class="btn btn-small" data-v2-d="comment">Comments (${A.D.forKey('proposal:' + f.id).length})</button>
        <button type="button" class="btn btn-small" data-v2-d="audit">Add to Audit</button></p>
      <p class="hint">Previews only. Applying a change requires design approval and a separate Figma update.</p>`;
    $('.close', d).addEventListener('click', () => { d.hidden = true; st.selected = null; });
    $('[data-v2-d="comment"]', d).addEventListener('click', () => A.openDiscussion(A.D.proposalTarget(f.id, f.title)));
    $('[data-v2-d="audit"]', d).addEventListener('click', () => A.prefillAudit({ subject: `${f.id} ${f.title}`, collection: f.collection || '', context: f.modes || 'All',
      values: isFix ? `Current: ${f.current} | Previous: ${f.previous} | V2: ${f.v2}` : '', issueType: 'Requires design review',
      evidence: `[${f.id}] ${f.reason || f.detail}`, proposal: isFix ? f.v2 : '', notes: `Source: Colour Foundation V2 [${f.id}] · proposed status ${f.status}` }));
  }
  function palette() {
    const base = [...A.BY_NAME.values()].filter((v) => v.collection === 'Base');
    const groups = {}; base.forEach((v) => { const g = v.name.split('/').slice(0, 2).join('/'); (groups[g] = groups[g] || []).push(v); });
    const num = (v) => { const n = Number(v.name.split('/').pop()); return Number.isNaN(n) ? 999 : n; };
    const ramp = (g, items) => `<div class="v2-ramp"><div class="v2-ramp-h mono">${esc(g)}</div><div class="v2-ramp-row">${items.sort((a, b) => num(a) - num(b) || a.name.localeCompare(b.name)).map((v) => `<div class="v2-chip" title="${esc(v.name)} ${v.resolvedByMode.Base.hex}"><span class="v2-chip-sw" style="background:${v.resolvedByMode.Base.hex}"></span><span class="mono">${esc(v.name.split('/').pop())}</span><span class="mono muted">${v.resolvedByMode.Base.hex}</span></div>`).join('')}</div></div>`;
    const vs = V.violet.scale;
    return `<section class="v2-panel"><h3>Proposed <code>palette/violet</code> (new, 14 steps)</h3><p class="hint">${esc(V.violet.method)} ★ marks the two official Fortuna colours, kept exactly.</p>
      <div class="v2-ramp-row">${vs.map((s) => `<div class="v2-chip${s.official ? ' official' : ''}" title="${esc(s.official || 'generated UI shade')}"><span class="v2-chip-sw" style="background:${s.hex}"></span><span class="mono">${s.official ? '★ ' : ''}${s.step}</span><span class="mono muted">${s.hex}</span></div>`).join('')}</div>
      <div class="table-wrap" style="margin-top:12px"><table class="data-table"><thead><tr><th>Step</th><th>HEX</th><th>OKLCH</th><th>Origin</th><th>White text on it</th><th>Black text on it</th><th>As text on dark surface #22222A</th><th>As text on white</th><th>Suitable for</th></tr></thead><tbody>
      ${vs.map((s) => `<tr><td class="mono">violet/${s.step}</td><td>${sw(s.hex)} <span class="mono">${s.hex}</span></td><td class="mono muted" style="font-size:11px">L ${s.L.toFixed(3)} C ${s.C.toFixed(3)} H ${s.H.toFixed(0)}</td><td>${s.official ? `<strong>${esc(s.official)}</strong>` : '<span class="muted">Generated UI shade</span>'}</td>
        ${['onWhiteText', 'onBlackText', 'asTextOnDarkSurface', 'asTextOnLightSurface'].map((k) => `<td>${ratioCell({ r: s.contrast[k], pass: s.contrast[k] >= 4.5 })}</td>`).join('')}<td class="muted" style="font-size:11px">${esc(s.uses.join(', ') || 'decorative only')}</td></tr>`).join('')}
      </tbody></table></div></section>
      <section class="v2-panel"><h3>Existing Base palette (unchanged, preserved)</h3>${Object.entries(groups).map(([g, items]) => ramp(g, items)).join('')}</section>`;
  }
  function brand() {
    const cls = (c) => ({ Matches: 'keep', 'Matches (reuse global white)': 'keep', 'Confirmed brand mismatch': 'decide', 'Potential approved UI variant': 'revise', 'Missing official colour': 'defer', 'Requires design decision': 'decide' }[c] || 'defer');
    return `<div class="table-wrap"><table class="data-table"><thead><tr><th>Brand</th><th>Official colour</th><th>Official HEX</th><th>Role in the guideline</th><th>Current NDS token(s)</th><th>Classification</th></tr></thead><tbody>
      ${V.brand.map((b) => `<tr><td><strong>${esc(b.brand)}</strong></td><td>${esc(b.name)}</td><td>${sw(b.hex)} <span class="mono">${b.hex}</span></td><td class="desc">${esc(b.role)}</td>
        <td class="mono" style="font-size:11px">${(b.current.match(/#[0-9A-Fa-f]{6}/g) || []).map((h) => sw(h)).join(' ')} ${esc(b.current)}</td><td><span class="v2-status ${cls(b.classification)}">${esc(b.classification)}</span></td></tr>`).join('')}
      </tbody></table></div>`;
  }
  function regression() {
    const R = V.regression; const ctxs = A.CONTEXTS;
    const rows = R.pairs.filter((p) => (!st.kind || p.kind === st.kind) && (st.only === 'all' || (st.only === 'changed' ? p.cells.some((c) => c.current.r !== c.v2.r || c.current.r !== c.previous.r) : p.cells.some((c) => !c.v2.pass))));
    return `<div class="toolbar"><label class="field"><span>Show</span><select id="v2-only"><option value="changed"${st.only === 'changed' ? ' selected' : ''}>Pairings that change</option><option value="failing"${st.only === 'failing' ? ' selected' : ''}>Failing in V2</option><option value="all"${st.only === 'all' ? ' selected' : ''}>All 62 pairings</option></select></label>
      <label class="field"><span>Kind</span><select id="v2-kind"><option value="">Text and non-text</option><option value="text"${st.kind === 'text' ? ' selected' : ''}>Text</option><option value="non-text"${st.kind === 'non-text' ? ' selected' : ''}>Non-text</option></select></label>
      <span class="result-count">${rows.length} pairings · each cell: Current → Previous → V2 · * translucent background (estimate)</span></div>
      <div class="table-wrap"><table class="matrix v2-reg"><thead><tr><th class="name">Pairing</th>${ctxs.map((c) => `<th class="ctx">${esc(c.label)}</th>`).join('')}</tr></thead><tbody>
      ${rows.map((p) => `<tr><td class="name"><div class="tok">${esc(p.fg)}</div><div class="muted sa-on">on <span class="mono">${esc(p.bg)}</span></div><span class="tag">${p.kind === 'non-text' ? 'UI 3:1' : 'Text'}</span></td>
        ${p.cells.map((c) => `<td class="v2-cell${!c.v2.pass ? ' fail' : ''}${c.current.r !== c.v2.r ? ' changed' : ''}">${tile(c.v2.bg, c.v2.fg, p.kind)}<div class="v2-triplet">${ratioCell(c.current, p.kind)}<span class="muted">→</span>${ratioCell(c.previous, p.kind)}<span class="muted">→</span>${ratioCell(c.v2, p.kind)}</div></td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }
  function impact() {
    return `<p class="hint">Every semantic token whose value V2 would change, with the audited pairings it takes part in and the variables that alias it. Values are previews; nothing is changed in Figma.</p>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>Semantic token</th><th>Collection</th><th>Mode</th><th>Current</th><th>V2</th><th>Audited pairings affected</th><th>Aliased by</th></tr></thead><tbody>
      ${V.impact.map((x) => `<tr><td class="mono">${esc(x.token)}</td><td>${esc(x.collection)}</td><td>${esc(x.ctx)}</td><td class="mono">${sw(hexOf(x.from))} ${esc(x.from)}</td><td class="mono">${sw(hexOf(x.to))} ${esc(x.to)}</td><td class="mono" style="font-size:11px">${esc(x.pairsAffected.join(', ') || 'none')}</td><td class="mono" style="font-size:11px">${esc(x.aliasedBy.join(', ') || 'none')}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  function whatif() {
    const sem = [...A.BY_NAME.values()].filter((v) => v.collection !== 'Base').map((v) => v.name).sort();
    const targets = [...[...A.BY_NAME.values()].filter((v) => v.collection === 'Base').map((v) => [v.name, v.resolvedByMode.Base.hex]), ...Object.entries(V.scenarioDefs.newPalette).map(([n, h]) => [n + ' (proposed)', h]), ...V.brand.map((b) => [`official ${b.brand} ${b.name}`, b.hex])];
    if (A.dataVersion !== 'v1') return '<section class="v2-panel"><h3>Preview an alternative mapping</h3><p>What-if previews start from the V1 baseline. Switch to <strong>V1 baseline</strong> in the header to use them.</p></section>';
    return `<section class="v2-panel"><h3>Preview an alternative mapping</h3><p class="hint">Starts from the V2 proposal, applies your mapping, and re-checks all 62 pairings in 7 modes in this browser. Nothing is written to Figma.</p>
      <div class="toolbar"><label class="field grow"><span>Semantic token</span><input list="v2-sem" id="wi-token" placeholder="e.g. color/content/selected"><datalist id="v2-sem">${sem.map((n) => `<option value="${esc(n)}">`).join('')}</datalist></label>
        <label class="field grow"><span>New value</span><select id="wi-target">${targets.map(([n, h]) => `<option value="${esc(n.endsWith('(proposed)') ? n.replace(' (proposed)', '') : n.startsWith('official ') ? h : n)}">${esc(n)} ${h}</option>`).join('')}</select></label>
        <button type="button" class="btn btn-primary" id="wi-run">Preview</button></div>
      <div class="v2-modes">${A.CONTEXTS.map((c) => `<label class="field check"><input type="checkbox" value="${c.id}" class="wi-ctx"${c.id === 'ftn-light' ? ' checked' : ''}> <span>${esc(c.label)}</span></label>`).join('')}</div>
      <div id="wi-out"></div></section>`;
  }
  function runWhatIf() {
    const tok = $('#wi-token').value.trim(); const target = $('#wi-target').value; const ctxs = $$('.wi-ctx').filter((x) => x.checked).map((x) => x.value);
    const out = $('#wi-out');
    if (!A.BY_NAME.has(tok) || A.BY_NAME.get(tok).collection === 'Base' || !ctxs.length) { out.innerHTML = '<p class="err">Choose a Theme or Brand token and at least one mode.</p>'; return; }
    const base = V2SC(); const sc = { ...base, tokens: { ...base.tokens } };
    ctxs.forEach((c) => { sc.tokens[`${tok}|${c}`] = target; });
    const pairs = window.NDS_AUDIT.pairs; const fixed = [], broke = [], touched = [];
    for (const p of pairs) for (const c of A.CONTEXTS.map((x) => x.id)) {
      const a = evalPair(p, c, base), b = evalPair(p, c, sc);
      if (a.r !== b.r) touched.push({ p, c, a, b });
      if (!a.pass && b.pass) fixed.push({ p, c, a, b }); if (a.pass && !b.pass) broke.push({ p, c, a, b });
    }
    const line = (x) => `<li><span class="mono">${esc(x.p.foreground)}</span> on <span class="mono">${esc(x.p.background)}</span> [${esc(A.CTX.get(x.c).label)}] ${ratioCell(x.a, x.p.kind)} → ${ratioCell(x.b, x.p.kind)}</li>`;
    out.innerHTML = `<p><strong>${tok}</strong> → <span class="mono">${esc(target)}</span> in ${ctxs.map((c) => A.CTX.get(c).label).join(', ')}: ${touched.length} check(s) change, <span class="v2-ratio pass">${fixed.length} fixed</span>, <span class="v2-ratio ${broke.length ? 'fail' : 'pass'}">${broke.length} broken</span>.</p>
      ${broke.length ? `<h4>Breaks</h4><ul class="v2-list">${broke.map(line).join('')}</ul>` : ''}${fixed.length ? `<h4>Fixes</h4><ul class="v2-list">${fixed.map(line).join('')}</ul>` : ''}
      ${touched.length ? `<h4>All changed checks</h4><ul class="v2-list">${touched.map(line).join('')}</ul>` : '<p class="muted">No audited pairing uses this token in the chosen modes.</p>'}`;
  }
  function issues() {
    const rows = V.newIssues.filter((x) => !st.sev || x.severity === st.sev);
    return `<div class="toolbar"><label class="field"><span>Severity</span><select id="v2-sev"><option value="">All</option>${['High', 'Medium', 'Low'].map((x) => `<option${st.sev === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label></div>
      <div class="table-wrap"><table class="data-table"><thead><tr><th>ID</th><th>Severity</th><th>Issue</th><th>Detail</th><th>Proposed status</th>${X ? '<th>Now in V2</th>' : ''}<th>Review decision</th><th class="no-print"></th></tr></thead><tbody>
      ${rows.map((x) => `<tr data-v2-fix="${x.id}"><td class="mono"><strong>${x.id}</strong></td><td><span class="sev ${x.severity}">${x.severity}</span></td><td>${esc(x.title)}</td><td class="desc" style="max-width:520px">${esc(x.detail)}</td><td>${pill(x.status.replace(/ \(.*\)$/, ''))}${/\(/.test(x.status) ? `<div class="muted" style="font-size:11px">${esc(x.status.match(/\((.*)\)/)[1])}</div>` : ''}</td>
        ${X ? (() => { const n = X.proposalIssues?.[x.id]; return n ? `<td style="max-width:360px"><span class="v2-status ${({ Resolved: 'keep', 'Resolved by decision': 'keep', 'Partly resolved': 'revise', Mitigated: 'revise', Open: 'decide' })[n.status] || 'defer'}">${esc(n.status)}</span><div class="muted" style="font-size:11px;margin-top:4px">${esc(n.detail)}</div></td>` : '<td></td>'; })() : ''}
        <td><select data-v2-review="${x.id}">${REVIEW.map((r) => `<option${decisionOf(x.id) === r ? ' selected' : ''}>${r}</option>`).join('')}</select></td><td class="no-print">${A.cmtButton(`data-v2-cmt="${x.id}"`, A.D.forKey('proposal:' + x.id), x.id)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }
  function bind(root) {
    const on = (sel, ev, fn) => { const el = $(sel, root); if (el) el.addEventListener(ev, fn); };
    on('#v2-search', 'input', (e) => { st.search = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#v2-search'); i.focus(); i.setSelectionRange(pos, pos); });
    on('#v2-status', 'change', (e) => { st.status = e.target.value; render(); });
    on('#v2-group', 'change', (e) => { st.group = e.target.value; render(); });
    on('#v2-conf', 'change', (e) => { st.confidence = e.target.value; render(); });
    on('#v2-only', 'change', (e) => { st.only = e.target.value; render(); });
    on('#v2-kind', 'change', (e) => { st.kind = e.target.value; render(); });
    on('#v2-sev', 'change', (e) => { st.sev = e.target.value; render(); });
    on('#wi-run', 'click', runWhatIf);
    on('#v2-vfilter', 'change', (e) => { st.vfilter = e.target.value; render(); });
    on('#v2-outcome', 'change', (e) => { st.outcome = e.target.value; render(); });
    on('#v2-vsearch', 'input', (e) => { st.vsearch = e.target.value; const pos = e.target.selectionStart; render(); const i = $('#v2-vsearch'); i.focus(); i.setSelectionRange(pos, pos); });
    $$('[data-v2-tok]', root).forEach((b) => b.addEventListener('click', (e) => {
      e.stopPropagation(); const id = b.dataset.v2Tok;
      const rec = A.BY_ID.get(id) || [...X.variables.modified, ...X.variables.added].find((x) => x.id === id);
      A.openDiscussion(A.D.tokenTarget({ id, name: rec.name, collection: rec.collection }));
    }));
    $$('[data-v2-review]', root).forEach((s) => { s.addEventListener('click', (e) => e.stopPropagation()); s.addEventListener('change', (e) => {
      const all = store.get(); all[s.dataset.v2Review] = { review: e.target.value, at: new Date().toISOString(), by: (() => { try { return JSON.parse(localStorage.getItem('nds-colour-explorer.author.v1') || '""'); } catch { return ''; } })() }; store.set(all);
    }); });
    $$('[data-v2-cmt]', root).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); const id = b.dataset.v2Cmt; const f = V.fixes.find((x) => x.id === id) || V.newIssues.find((x) => x.id === id); A.openDiscussion(A.D.proposalTarget(id, f.title)); }));
    $$('tr[data-v2-fix]', root).forEach((tr) => tr.addEventListener('click', () => detail(tr.dataset.v2Fix)));
  }
  window.NDSV2View = {
    ready: false,
    init(app) { A = app; esc = app.esc; $ = (s, r = document) => r.querySelector(s); $$ = (s, r = document) => [...r.querySelectorAll(s)]; this.ready = true; render(); },
    render,
  };
})();
