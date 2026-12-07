/* UDS colour migration v3 (read-only).
   Legacy Mooncake variables -> NDS, compared with the October delivery, for Fortuna (FTN), Casa (CP) and PSK in Dark and Light.
   Data: window.NDS_MIGRATION_V3 (data/migration-v3.js), built by tools/migration/build-migration.py.
   Nothing here writes to Figma or to the sites; filters and the selected brand stay in this browser. */
(function () {
  'use strict';
  const M = window.NDS_MIGRATION_V3;
  const KEY = 'nds-colour-explorer.migration-v3.v1';
  const BRANDS = [['ftn', 'Fortuna'], ['cp', 'Casa'], ['psk', 'PSK']];
  const THEMES = [['dark', 'Dark'], ['light', 'Light']];
  const TABS = [['overview', 'Overview'], ['mapping', 'Mapping'], ['scoped', 'Scoped overrides'], ['fixes', 'Fix list'], ['compare', 'Comparisons'], ['coverage', 'Coverage']];
  const ACTIONS = ['Changed', 'Changed (retire to mapped)', 'Implementation fix', 'Added', 'Kept (pass-through)', 'Unchanged (scoped override)', 'Unchanged (usage note)', 'Unchanged', 'Not in production CSS'];
  const ACTION_NOTE = {
    'Changed': 'The October target is replaced.',
    'Changed (retire to mapped)': 'October said retire, but components still use it, so it is mapped.',
    'Implementation fix': 'The October target is right; the October mapper did not implement it.',
    'Added': 'Not in the October table. Now mapped.',
    'Kept (pass-through)': 'Not mapped yet: the mapper must keep the production value, or it becomes undefined.',
    'Unchanged (scoped override)': 'Same global target; specific components use another token.',
    'Unchanged (usage note)': 'Same target, with a usage rule found in testing.',
    'Unchanged': 'Same as October.',
    'Not in production CSS': 'October rows that do not exist in production.',
  };
  let A, esc, $, $$;
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
  const st = Object.assign({ tab: 'overview', brand: 'ftn', theme: 'dark', search: '', action: '', scopedOnly: false, changedOnly: false, owner: '', fsearch: '', selected: null }, load(), { selected: null });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tab: st.tab, brand: st.brand, theme: st.theme, action: st.action, owner: st.owner })); } catch { /* storage unavailable */ } };

  const actionClass = (a) => ({ 'Changed': 'replace', 'Changed (retire to mapped)': 'replace', 'Implementation fix': 'revise', 'Added': 'keep', 'Kept (pass-through)': 'decide', 'Unchanged (scoped override)': 'revise', 'Unchanged (usage note)': 'defer', 'Unchanged': 'defer', 'Not in production CSS': 'reject' }[a] || 'defer');
  const pill = (a) => `<span class="v2-status ${actionClass(a)}" title="${esc(ACTION_NOTE[a] || '')}">${esc(a)}</span>`;
  // inline markdown used in the fix list: `code` and **bold**
  const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  const sw = (v, title) => {
    if (!v || !v.css) return `<span class="sw sw-sm mig-none" title="${esc(title || v?.text || 'none')}"><i></i></span>`;
    return `<span class="sw sw-sm" title="${esc(title || v.text)}"><i style="background:${esc(v.css)}"></i></span>`;
  };
  const vtext = (v) => {
    if (!v) return '';
    if (v.text === '(empty)') return '<span class="err" title="Declared with an empty value in production: the colour falls back to the inherited value">empty in production</span>';
    return `<span class="val">${esc(v.text)}</span>`;
  };
  const cell = (v) => `<span class="mig-cell">${sw(v)}${vtext(v)}</span>`;
  // compare colour and alpha, not the CSS string (rgba spacing differs between sources); gradients compare by text
  const sig = (v) => v.hex ? `${v.hex}|${Math.round((v.alpha ?? 1) * 100)}` : (v.css || v.text || '');
  const changed = (r) => { const l = r.legacy[st.brand][st.theme], n = r.v3[st.brand][st.theme]; return sig(l) !== sig(n); };

  function controls() {
    const seg = (items, key, label) => `<div class="seg" role="group" aria-label="${label}">${items.map(([k, l]) => `<button type="button" data-mig-${key}="${k}" aria-pressed="${st[key] === k}">${l}</button>`).join('')}</div>`;
    return `<div class="toolbar mig-bar">${seg(TABS, 'tab', 'Migration sections')}<span class="mig-sp"></span>${seg(BRANDS, 'brand', 'Brand')}${seg(THEMES, 'theme', 'Theme')}</div>`;
  }

  // ---------- Overview ----------
  function overview() {
    const c = M.counts;
    const cards = ACTIONS.filter((a) => c[a]).map((a) => `<button type="button" class="mig-card" data-mig-goto="${esc(a)}"><b>${c[a]}</b><span>${esc(a)}</span><small>${esc(ACTION_NOTE[a])}</small></button>`).join('');
    const own = {}; M.fixes.forEach((f) => { own[f.owner] = (own[f.owner] || 0) + 1; });
    const empties = M.rows.filter((r) => ['cp', 'psk'].some((b) => r.legacy[b].dark.text === '(empty)')).length;
    return `<div class="v2-panel"><h3>UDS colour migration v3</h3>
      <p>Every legacy Mooncake colour variable mapped to NDS, compared with the October delivery (${esc(M.meta.base)}). Values come from the NDS library ${esc(M.meta.library)} and production Mooncake, for <strong>Fortuna, Casa and PSK in Dark and Light</strong>. Use the brand and theme switches at the top right.</p>
      <p class="muted">Handoff of ${esc(M.meta.date)} · preview extension v${esc(M.meta.extension)} · <a href="${esc(M.meta.repo)}" target="_blank" rel="noopener">handoff repo on GitHub</a></p></div>
      <div class="mig-cards">${cards}</div>
      <div class="v2-grid">
        <div class="v2-panel"><h3>Since October</h3><ul class="v2-list">
          <li><strong>${M.rows.length}</strong> legacy variables in the mapping table.</li>
          <li><strong>${M.scopedCount}</strong> scoped overrides on <strong>${M.scopedVars}</strong> variables: the global mapping stays, specific components use another token.</li>
          <li><strong>${M.fixes.length}</strong> items in the fix list, by owning team.</li>
          <li><strong>${M.coverage.length} of ${M.coverage.length}</strong> extension rules map to a fix-list item.</li>
          <li><strong>No global mapping target changed after 26 Nov.</strong></li></ul></div>
        <div class="v2-panel"><h3>The three rules behind most fixes</h3><ol class="v2-list">
          <li><strong>Pass-through (M-6).</strong> The mapper declares 116 of 193 production variables; the rest must keep their production value.</li>
          <li><strong>The dark grey ladder changed.</strong> Legacy dark borders were as light as surfaces; NDS dark borders are darker than surfaces, so one-to-one names lose visible lines.</li>
          <li><strong>A fill token is not a text token.</strong> <code>--color-primary</code>, <code>surface-brand--hover</code> and <code>content-disabled</code> are used as text too; text uses <code>content/*</code> tokens.</li></ol></div>
        <div class="v2-panel"><h3>Fix list by owner</h3><table class="data-table mig-mini"><tbody>${Object.entries(own).map(([o, n]) => `<tr data-mig-owner-go="${esc(o)}"><td>${esc(o)}</td><td class="num">${n}</td></tr>`).join('')}</tbody></table></div>
        <div class="v2-panel"><h3>Found in production data</h3><p><strong>${empties}</strong> legacy variables are declared with an <span class="err">empty value</span> in Casa and PSK Dark. Their colours fall back to the inherited value (for example the black lock icon, L-1). Pass-through keeps them empty, so components that use them need a token.</p></div>
      </div>`;
  }

  // ---------- Mapping ----------
  function rowsFiltered() {
    const q = st.search.trim().toLowerCase();
    return M.rows.filter((r) => (!st.action || r.action === st.action) && (!st.scopedOnly || r.scoped.length) && (!st.changedOnly || changed(r))
      && (!q || [r.token, r.target, r.octTarget, r.ref, r.family, ...r.scoped.map((s) => s.ref + ' ' + s.where)].join(' ').toLowerCase().includes(q)));
  }
  function mapping() {
    const rows = rowsFiltered();
    const opt = ACTIONS.filter((a) => M.counts[a]).map((a) => `<option${st.action === a ? ' selected' : ''}>${esc(a)}</option>`).join('');
    const bl = BRANDS.find((b) => b[0] === st.brand)[1], tl = st.theme === 'dark' ? 'Dark' : 'Light';
    return `<div class="toolbar">
        <label class="field grow"><span>Search</span><input type="search" id="mig-search" value="${esc(st.search)}" placeholder="Legacy variable, target, ref or component"></label>
        <label class="field"><span>v3 action</span><select id="mig-action"><option value="">All (${M.rows.length})</option>${opt}</select></label>
        <label class="field check"><input type="checkbox" id="mig-scoped"${st.scopedOnly ? ' checked' : ''}><span>With scoped overrides</span></label>
        <label class="field check"><input type="checkbox" id="mig-changed"${st.changedOnly ? ' checked' : ''}><span>Value changes in ${bl} ${tl}</span></label></div>
      <p class="muted mig-count">${rows.length} of ${M.rows.length} variables · values for <strong>${bl} ${tl}</strong>. October values exist for Fortuna only.</p>
      <div class="mig-scroll"><table class="data-table mig-map"><thead><tr><th>Legacy variable</th><th>v3 action</th><th>October target</th><th>v3 target</th><th>Legacy (production)</th><th>October mapper${st.brand === 'ftn' ? '' : ' (FTN)'}</th><th>v3</th><th>Scoped</th></tr></thead><tbody>
      ${rows.map((r) => `<tr data-mig-row="${esc(r.token)}" aria-selected="${st.selected === r.token}">
        <td><code class="mono">${esc(r.token)}</code>${r.ref ? ` <span class="mig-ref">${esc(r.ref)}</span>` : ''}<div class="muted mig-fam">${esc(r.family)}</div></td>
        <td>${pill(r.action)}</td><td class="mig-t">${esc(r.octTarget || '—')}</td><td class="mig-t">${esc(r.target || '—')}</td>
        <td>${cell(r.legacy[st.brand][st.theme])}</td><td>${cell(r.octFtn[st.theme])}</td>
        <td>${cell(r.v3[st.brand][st.theme])}${changed(r) ? ' <span class="mig-delta" title="Differs from the legacy production value">changed</span>' : ''}</td>
        <td>${r.scoped.length ? `<span class="count-pill">${r.scoped.length}</span>` : ''}</td></tr>`).join('') || '<tr><td colspan="8" class="empty">No variables match.</td></tr>'}
      </tbody></table></div>`;
  }
  function detail(token) {
    const r = M.rows.find((x) => x.token === token); const d = $('#mig-detail'); if (!r) { d.hidden = true; return; }
    const grid = `<table class="data-table mig-grid"><thead><tr><th>Brand</th><th>Theme</th><th>Legacy</th><th>v3</th></tr></thead><tbody>
      ${BRANDS.map(([b, bl]) => THEMES.map(([t, tl], k) => `<tr${b === st.brand && t === st.theme ? ' class="mig-cur"' : ''}><td>${k ? '' : bl}</td><td>${tl}</td><td>${cell(r.legacy[b][t])}</td><td>${cell(r.v3[b][t])}</td></tr>`).join('')).join('')}</tbody></table>`;
    d.innerHTML = `<button type="button" class="btn close" id="mig-close">Close</button><h3>${esc(r.token)}</h3>
      <p>${pill(r.action)} ${r.ref ? `<span class="mig-ref">${esc(r.ref)}</span>` : ''}</p>
      <dl><dt>Family</dt><dd>${esc(r.family)}</dd><dt>October target</dt><dd>${esc(r.octTarget || '—')} <span class="muted">${esc(r.octDisp || '')}</span></dd>
      <dt>October mapper</dt><dd><code>${esc(r.octImpl || '—')}</code></dd><dt>v3 target</dt><dd>${esc(r.target || '—')}</dd>
      <dt>v3 expression</dt><dd><code>${esc(r.expr || '—')}</code></dd><dt>Owner</dt><dd>${esc(r.owner || '—')}</dd><dt>Evidence</dt><dd>${esc(r.evidence || '—')}</dd></dl>
      <h4>Values by brand and theme</h4>${grid}
      ${r.reason ? `<h4>Reason</h4><p class="mig-reason">${esc(r.reason)}</p>` : ''}
      ${r.scoped.length ? `<h4>Scoped overrides</h4><ul class="v2-list">${r.scoped.map((s) => `<li><span class="mig-ref">${esc(s.ref)}</span> ${esc(s.where)}: use <strong>${esc(s.use)}</strong> <span class="muted">(${esc(s.scope)})</span></li>`).join('')}</ul>` : ''}`;
    d.hidden = false;
    $('#mig-close', d).addEventListener('click', () => { st.selected = null; d.hidden = true; $$('tr[data-mig-row]').forEach((t) => t.setAttribute('aria-selected', 'false')); });
  }

  // ---------- Scoped overrides ----------
  function scoped() {
    const list = M.rows.flatMap((r) => r.scoped.map((s) => ({ ...s, token: r.token, r })));
    const key = (x) => [x.ref[0], Number(x.ref.replace(/\D/g, '')), x.token];
    list.sort((a, b) => { const p = key(a), q = key(b); return p[0] < q[0] ? -1 : p[0] > q[0] ? 1 : p[1] - q[1] || (p[2] < q[2] ? -1 : 1); });
    return `<p class="muted mig-count">${list.length} overrides on ${M.scopedVars} variables. The global v3 target stays; in these places the component uses the token given. Swatch: the global v3 value for ${BRANDS.find((b) => b[0] === st.brand)[1]} ${st.theme}.</p>
      <div class="mig-scroll"><table class="data-table"><thead><tr><th>Ref</th><th>Legacy variable</th><th>Global v3</th><th>Where</th><th>Use instead</th><th>Themes and brands</th></tr></thead><tbody>
      ${list.map((x) => `<tr data-mig-row="${esc(x.token)}"><td><span class="mig-ref">${esc(x.ref)}</span></td><td><code class="mono">${esc(x.token)}</code></td><td>${cell(x.r.v3[st.brand][st.theme])}</td><td>${esc(x.where)}</td><td><strong>${esc(x.use)}</strong></td><td class="muted">${esc(x.scope)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  // ---------- Fix list ----------
  function fixes() {
    const owners = [...new Set(M.fixes.map((f) => f.owner))];
    const q = st.fsearch.trim().toLowerCase();
    const list = M.fixes.filter((f) => (!st.owner || f.owner === st.owner) && (!q || Object.values(f).join(' ').toLowerCase().includes(q)));
    return `<div class="toolbar"><label class="field grow"><span>Search</span><input type="search" id="mig-fsearch" value="${esc(st.fsearch)}" placeholder="ID, selector, token or page"></label>
      <label class="field"><span>Owner</span><select id="mig-owner"><option value="">All (${M.fixes.length})</option>${owners.map((o) => `<option${st.owner === o ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label></div>
      <p class="muted mig-count">${list.length} items. Implement each as written in "Change to", in the component or the app's token configuration, not by copying the preview extension's CSS.</p>
      <div class="mig-scroll"><table class="data-table mig-fix"><thead><tr><th>ID</th><th>Owner</th><th>Where</th><th>Today</th><th>Change to</th><th>Evidence</th></tr></thead><tbody>
      ${list.map((f) => `<tr><td><span class="mig-ref">${esc(f.id)}</span></td><td class="muted">${esc(f.owner)}</td><td>${md(f.where)}</td><td>${md(f.today)}</td><td>${md(f.change)}${f.why ? `<div class="muted mig-why">${md(f.why)}</div>` : ''}</td><td class="muted">${md(f.evidence)}</td></tr>`).join('')}
      </tbody></table></div>`;
  }

  // ---------- Comparisons ----------
  function compare() {
    return `<p class="muted mig-count">Before and after images from the handoff. Open one to see it full size.</p>
      <div class="mig-gallery">${M.images.map((i) => `<a class="mig-shot" href="${esc(i.file)}" target="_blank" rel="noopener"><img src="${esc(i.file)}" alt="${esc(i.caption)}" loading="lazy"><span>${i.ref ? `<span class="mig-ref">${esc(i.ref)}</span> ` : ''}${esc(i.caption)}</span></a>`).join('')}</div>`;
  }

  // ---------- Coverage ----------
  function coverage() {
    return `<p class="muted mig-count">Every rule in the preview extension v${esc(M.meta.extension)} and where it is covered in the fix list. "Extension mechanics" rules make the preview work and need no development work.</p>
      <div class="mig-scroll"><table class="data-table"><thead><tr><th>Extension rule</th><th>Covered by</th><th>Owner</th></tr></thead><tbody>
      ${M.coverage.map((c) => `<tr><td><code class="mono">${esc(c.rule)}</code></td><td>${esc(c.covered)}</td><td class="muted">${esc(c.owner)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  function render() {
    const root = $('#mig-main');
    if (!M) { root.innerHTML = '<p class="empty">Migration data not found. Run <code>python3 tools/migration/build-migration.py</code>.</p>'; return; }
    const body = { overview, mapping, scoped, fixes, compare, coverage }[st.tab] || overview;
    root.innerHTML = controls() + `<div class="mig-body">${body()}</div>`;
    bind(root); save();
    if (st.selected && st.tab === 'mapping') detail(st.selected); else $('#mig-detail').hidden = true;
  }
  function keepFocus(id, fn) { return (e) => { fn(e); const pos = e.target.selectionStart; render(); const i = $('#' + id); if (i) { i.focus(); i.setSelectionRange(pos, pos); } }; }
  function bind(root) {
    $$('[data-mig-tab]', root).forEach((b) => b.addEventListener('click', () => { st.tab = b.dataset.migTab; render(); }));
    $$('[data-mig-brand]', root).forEach((b) => b.addEventListener('click', () => { st.brand = b.dataset.migBrand; render(); }));
    $$('[data-mig-theme]', root).forEach((b) => b.addEventListener('click', () => { st.theme = b.dataset.migTheme; render(); }));
    $$('[data-mig-goto]', root).forEach((b) => b.addEventListener('click', () => { st.tab = 'mapping'; st.action = b.dataset.migGoto; render(); }));
    $$('[data-mig-owner-go]', root).forEach((b) => b.addEventListener('click', () => { st.tab = 'fixes'; st.owner = b.dataset.migOwnerGo; render(); }));
    const on = (id, ev, fn) => { const el = $('#' + id, root); if (el) el.addEventListener(ev, fn); };
    on('mig-search', 'input', keepFocus('mig-search', (e) => { st.search = e.target.value; }));
    on('mig-fsearch', 'input', keepFocus('mig-fsearch', (e) => { st.fsearch = e.target.value; }));
    on('mig-action', 'change', (e) => { st.action = e.target.value; render(); });
    on('mig-owner', 'change', (e) => { st.owner = e.target.value; render(); });
    on('mig-scoped', 'change', (e) => { st.scopedOnly = e.target.checked; render(); });
    on('mig-changed', 'change', (e) => { st.changedOnly = e.target.checked; render(); });
    $$('tr[data-mig-row]', root).forEach((tr) => tr.addEventListener('click', () => {
      st.selected = tr.dataset.migRow;
      if (st.tab !== 'mapping') { st.tab = 'mapping'; st.search = st.selected; render(); return; }
      $$('tr[data-mig-row]', root).forEach((t) => t.setAttribute('aria-selected', String(t === tr))); detail(st.selected);
    }));
  }
  window.NDSMigrationView = {
    ready: false,
    init(app) { A = app; esc = app.esc; $ = (s, r = document) => r.querySelector(s); $$ = (s, r = document) => [...r.querySelectorAll(s)]; this.ready = true; render(); },
    render,
  };
})();
