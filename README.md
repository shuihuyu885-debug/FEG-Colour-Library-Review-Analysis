# NDS Colour Explorer

A read-only, browser-based dashboard for reviewing the NDS Foundation colour tokens. Use it to explore the colour architecture, compare brands and themes, check contrast, and record review decisions.

It does not edit tokens. Nothing in this folder writes to Figma.

## Opening it

Double-click `index.html`. The page opens straight from disk in any modern browser, with no server and no install, because the data is also shipped as a script (`data/nds-colour-tokens.js`).

The interface follows Apple's Human Interface Guidelines:
- system font
- system colours
- segmented control navigation
- a translucent header

It switches between light and dark automatically with your system appearance. Printouts are always light.

If your browser blocks local files, or you prefer a server:

```sh
cd NDS_Colour_Explorer
python3 -m http.server 8000
# then open http://localhost:8000
```

## Source of truth

| | |
|---|---|
| Figma file | NDS / Tokens / Variables library (`RKduL8UHSJyIMVyotTzSZS`) |
| Collections | Base (1 mode), Theme (Dark, Light), Brand (FTN Dark, FTN Light, CP Light, CP Dark, PSK Light, PSK Dark, LobBet) |
| V2 library (default) | 245 colour variables: Base 134, Theme 56, Brand 55. Colour Foundation V2 as written to Figma and read back on 2026-10-16, plus the lime scale added on 2026-10-19 (fingerprint 3011441303). Not yet published. |
| V1 baseline | 213 colour variables: Base 105, Theme 56, Brand 52. Export of 2026-10-15, before V2 (fingerprint 1353698042). |

Switch between them with **V2 library / V1 baseline** in the header (or `?data=v1` / `?data=v2` in the URL). The choice is remembered in the browser. Every view (Explorer, Matrix, Pairing Lab, Pairing Audit) uses the selected version. The export date and time appear in the header and in every printout.

## Colour Foundation V2

The **Foundation V2** tab opens on **Implemented**, which compares V1 with the V2 library:
- the change log (change IDs, approvals, reasons)
- every changed mode value and every new variable, V1 vs V2, with swatches and aliases
- the regression over the 434 shared checks (62 pairings × 7 modes): 34 fixed, 7 improved, 0 regressions; failing checks 90 → 56
- the four new SafeBet pairings, audit findings 27 → 13, checks outside the audited pairings, and open / on-hold items

**V2.1 proposals** lists what is left: each proposal for the remaining failing checks, prioritised by pairing strength (T1 Confirmed, T2 Strong, T3 Review, T4 unlinked), with the simulated cross-impact of the recommended option and the rejected options. Data: `data/v2/proposals-impact.js`, built by `node tools/v2/crossimpact.mjs` from `tools/v2/proposals.json`.

The master change list for dev and PO (V1 to latest, one row per variable and mode) downloads from Implemented → Variable changes, or open `reports/v2/NDS_Colour_Changes_V1_to_Latest.csv`. Rebuild it with `node tools/v2/build-change-list.mjs`.

The other sub-tabs keep the proposal that led to V2, for reference. What-if previews start from the V1 baseline, so they are available only when V1 is selected.

The V2 audit report is `reports/v2/NDS_Semantic_Pairing_Audit_V2.md`. The Figma Working Log is on the "change log" page of the variables library.

No legacy Sportsbook tokens and no GitHub snapshots are used.


## Migration v3

The **Migration v3** tab shows the UDS colour migration as handed off on 3 Dec 2026: every legacy Mooncake colour variable mapped to NDS, compared with the October delivery (the October Final mapping table of 11 Oct 2026 and the CDN `uds-mapper` `1dc73a7a75e7`). Switch **Fortuna, Casa or PSK** and **Dark or Light** at the top right of the tab.

| Section | What it shows |
|---|---|
| Overview | Counts per v3 action, the fix list by owning team, the three rules behind most fixes, and the legacy variables that production declares empty in Casa and PSK Dark |
| Mapping | All 188 legacy variables: October target, v3 target, and the legacy, October (Fortuna only) and v3 values for the selected brand and theme. Select a row for all six brand and theme values, the reason and the scoped overrides |
| Scoped overrides | The 22 places where the global mapping stays but a component uses another token |
| Fix list | All items of `DEV-FIXES.md`, filterable by owner |
| Comparisons | Before and after images from the handoff |
| Coverage | Every rule in the preview extension v3.44.0 and the fix-list item that covers it |

The tab is read-only. Its data is `data/migration-v3.js`, built from copies of the inputs in `tools/migration/sources/`:

```sh
python3 tools/migration/build-migration.py
```

The inputs are the v3 mapping rows (`mapping-v2-rows-2026-12-03.json`), the NDS token files of the preview extension v3.44.0 (library 2416477373548507558, 31 Oct 2026), the production Mooncake files (checked against the mapping table: 293 of 293 Fortuna values match), and `DEV-FIXES.md` and `COVERAGE.md` from the handoff repo `UDS-Colour-Migration-Handoff-v2`.

## Files

| Path | What it is |
|---|---|
| `index.html`, `styles.css`, `app.js` | The dashboard: plain HTML, CSS and JavaScript, with no frameworks or dependencies. |
| `discussions.js` | Discussion data model, local persistence and import/merge logic, kept separate from the UI. |
| `docs/discussions.md` | Discussion data structure and the plan for a shared backend. |
| `data/semantic-pairs.json` | Pairings audited by the Semantic Pairing Audit (editable). |
| `tools/build-audit.mjs` | Builds `data/semantic-audit.json`/`.js` and `reports/NDS_Semantic_Pairing_Audit.md`. |
| `data/figma-variables-raw.json` | Raw export from Figma: collections, modes, variable IDs and keys, names, descriptions, scopes, and the value per mode (alias or colour). |
| `data/nds-colour-tokens.json` | **Complete exported token data**: the raw export plus resolved values, alias chains, "aliased by" lists and resolution rules. |
| `data/nds-colour-tokens.js` | The same data as a script, so `index.html` works from disk. |
| `tools/figma-plugin/` | Read-only Figma development plugin that produces the raw export. |
| `tools/build-data.mjs` | Resolves aliases and writes the two data files (Node 18+, no dependencies). `--dir data/v2` builds V2. Supports Figma alias-with-opacity values. |
| `data/v2/` | V2 library: raw read-back, resolved tokens, `semantic-pairs.json` (V1 pairings + SafeBet), audit, and `audit-diff.json`/`.js` (V1 vs V2). |
| `data/snapshots/` | BEFORE and AFTER snapshots of the Figma variables for 2026-10-16 (rollback reference). |
| `tools/v2/after-snapshot.mjs` | Rebuilds the AFTER snapshot from BEFORE plus the logged V2 changes and prints per-variable hashes to check against Figma. |
| `tools/v2/changelog.json`, `tools/v2/build-diff.mjs` | Change IDs and reasons; builds the V1 vs V2 comparison. |

## The four views

### 1. Token Explorer

- **Sidebar:** filter by collection (Base, Theme, Brand) and by semantic group (for example `color/content` or `palette/grey`).
- **Table:** swatch, token name, collection, group, description, resolved HEX or RGBA, direct alias and available modes.
- **Show values for:** chooses the brand × theme context. The mode strip under each swatch shows every mode at once.
- **Detail panel:** click a row to open it. It shows:
  - the variable ID and key
  - scopes
  - the full alias chain for every mode
  - the resolved value in every brand × theme context
  - which variables alias this one

### 2. Brand × Theme Matrix

- **Columns:** FTN Dark, FTN Light, CP Dark, CP Light, PSK Dark, PSK Light, with LobBet in a separate column.
- **Rows:** every Theme and Brand token, grouped by semantic group.
- **Filters:** search, collection, group, and behaviour:
  - Same in all six
  - Varies by theme only
  - Varies by brand
- **Clicking a value** highlights every cell with the same resolved value and shows the alias chain. A shared value is only a pointer. It is not evidence that tokens are redundant.

### 3. Colour Pairing Lab

- **Choosing a pair:** pick a background token and a foreground token, then add alternative foregrounds to compare them side by side.
- **Each context shows:**
  - a live sample
  - the WCAG contrast ratio
  - normal text AA (4.5:1)
  - large text AA (3:1)
  - UI and non-text (3:1)
- **Translucent colours:**
  - Foregrounds are composited over the background.
  - Backgrounds are composited over `color/background/base` of the same context.
- A passing ratio does not mean a pairing is semantically correct.

### 4. Audit & Decisions

- **Flagging:** use "Flag for review" in the Explorer, Matrix or Pairing Lab, or add an item by hand.
- **Fields:** token or pair, collection, brand/theme, current values, issue type, evidence, proposed solution, decision status and notes.
- **Storage:** items are stored in this browser only (localStorage). Use **Export JSON** or **Export CSV** to share them.
- **Import:** **Import** accepts either format and merges by ID, so re-importing an export updates items instead of duplicating them.

### 5. Semantic Pairing Audit

This is a read-only audit of foreground/background combinations across FTN, CP and PSK (Dark and Light) and LobBet.

**Pairings**
- **Where they are defined:** `data/semantic-pairs.json`, which the design team can edit.
- **What each pairing records:** a classification and the evidence for it.
- **Classifications:**
  - **Confirmed pairing**, for example the explicit `on-*` naming.
  - **Strong candidate**, from names, descriptions or audited component usage.
  - **Needs design review**.
- Not every surface is paired with every content token.

**Contrast check**
- WCAG 2.x contrast for every pairing in all seven contexts:
  - Text: AA 4.5:1, AA large 3:1 and AAA.
  - Non-text: 3:1.
- Ratios are compared unrounded and shown truncated, so 2.996:1 shows as 2.99 and fails.
- Translucent backgrounds are marked context-dependent rather than passed.

**Contrast matrix**
- Each cell shows a live preview, the ratio and the status. Failing cells are highlighted.
- Click a cell to see:
  - the alias chains for both tokens
  - a side-by-side comparison with a working mode (same brand first)
  - the findings
  - comment buttons at pair, mode and token level

**Findings report**
- A prioritised list (`SPA-001`...). Each finding records:
  - severity
  - type: confirmed failure, alias anomaly, or hypothesis
  - category: A. wrong semantic usage, B. wrong value or alias, C. invalid pairing, D. cross-brand/theme inconsistency, or E. requires design decision
  - values
  - lowest ratio
  - root-cause hypothesis
  - evidence
  - confidence
  - next step
  - review status
- **Add to Audit** pre-fills an audit item tagged with the finding ID. Once it exists, the button opens that item instead, so existing decisions are never overwritten.

**Report and rebuild**
- `reports/NDS_Semantic_Pairing_Audit.md` is a printable report of the same findings.
- To rebuild after a data update, or after editing the pairings:

```sh
node tools/build-data.mjs     # token data from the Figma export
node tools/build-audit.mjs    # audit, dashboard data and report
```

## Comments and discussions

Leave comments on tokens and colour pairs, and keep the discussion next to the colour, in the same way as Figma comments.

**Three levels of comment:**
- **Token:** for example `color/content/on-active`. Use the comment icon next to the token in the Explorer or the Matrix.
- **Token in one brand / theme:** for example `color/content/on-active` in CP Dark. Click a Matrix cell, then choose **Comment on this mode**.
- **Colour pair in one brand / theme:** a background, a foreground and a brand/theme, for example `color/content/on-active` on `color/content/active` in CP Dark. Use the comment icon beside the contrast ratio in the Pairing Lab.

**The Discussion panel** opens on the right. It shows:
- the token or pair
- its collection
- the selected brand / theme
- the current colour and HEX (or the contrast, for a pair)
- every thread, with authors, timestamps, replies and history

From the panel you can:
- add Figma links
- **Resolve** or **Reopen** a thread
- turn a thread into an **audit issue**

Several discussions can exist on the same target. For token-level threads, **All on this token** shows the complete history, including mode and pair threads.

**Indicators and filters:**
- A blue count shows open discussions. A grey count means all discussions there are resolved.
- In the Matrix, a small dot on a cell marks a mode-level discussion, so the matrix stays uncluttered.
- **Unresolved comments** in the Explorer and the Matrix filters to tokens with open discussions.
- **Comments** in the header lists every discussion.

**Your name** is asked for once, and recorded with each comment.

**Storage:**
- Discussions are stored in this browser, separately from the token data, and survive data refreshes.
- Use **Export** and **Import** in the panel footer to share them. Import merges by thread ID and never deletes.

**Audit link:**
- **Create audit issue** pre-fills an audit item with the discussion transcript.
- The audit item lists its related discussions and the **Final agreed action**, and the thread shows its audit status.

Resolving a discussion never changes Figma or any token value.

The data model and a plan for a future GitHub Issues backend are in `docs/discussions.md`. That backend is not connected: authentication, access and repository visibility must be confirmed first.

## Printing

1. Choose **A3 landscape** or **A2 landscape** in the header.
2. Click **Print this view**.

The printout:
- hides navigation and controls
- uses a white background
- repeats table headers on each page
- prints swatches in colour
- carries a line with the source file, data export time, print time and active filters

What each view prints:

| View | Printout |
|---|---|
| Token Explorer | Full Token Overview, with the current filters (choose "All collections" for everything) |
| Matrix | Filtered Brand × Theme Matrix |
| Pairing Lab | Colour Pairing Comparison |
| Audit | Audit & Decision List |

## How values are resolved

- **Base:** has one mode.
- **Theme tokens:** resolve in the context's Theme mode (Dark or Light).
- **Brand tokens:** resolve in the context's Brand mode.
- **Aliases into another collection:** resolve in the mode that the context pins for that collection.
- **Aliases within the same collection:** keep the same mode.
- **LobBet:** exists only as a Brand mode, so it is paired with Theme Dark.

`tools/build-data.mjs` never guesses. If a value cannot be resolved (a missing variable, a missing mode or an alias cycle), it is flagged:
- in a banner at the top of the dashboard
- as "Unresolved" in the tables

The build also exits with an error.

In the current export, all 1,337 resolved values resolved.

## Updating the data when Figma changes

1. **Export from Figma.** Open the canonical NDS / Tokens / Variables library in the Figma desktop app.
   - Go to Plugins > Development > Import plugin from manifest, and pick `tools/figma-plugin/manifest.json`.
   - Run **NDS Colour Export**.
   - Copy the JSON from the window into `data/figma-variables-raw.json`.
   - The plugin only reads variables. It has no network access.
2. **Build.** For the V2 library put the export in `data/v2/figma-variables-raw.json` (keep its `version` field), then:
   ```sh
   node tools/build-data.mjs --dir data/v2
   node tools/build-audit.mjs --dir data/v2
   node tools/v2/build-diff.mjs
   node tools/v2/build-change-list.mjs
   node tools/v2/crossimpact.mjs
   ```
   `build-data` must end with `All values resolved.` and `build-diff` must report `0 unexpected`. Without `--dir`, the commands rebuild the V1 baseline in `data/`.
3. **Reload** `index.html`.

Audit notes are kept in the browser, so they survive data updates.

## Validation done for this export

- **Counts:** 213 colour variables exported, which matches the Figma collections (105 / 56 / 52). 1,337 values resolved, 0 unresolved.
- **Cross-check against Figma:**
  - 474 of 474 brand/theme values match the resolved values recorded from Figma during the 2026-10-11 Sportsbook migration.
  - That check covers every canonical Theme and Brand destination in all six brand/theme combinations.
- **Browser test (headless Chrome):**
  - All four views render with no console errors.
  - Filters, the detail panel and matrix highlighting work.
  - Contrast was checked against a reference pair: white on black gives 21.00:1.
  - The audit add, export and import round trip works for both CSV and JSON, including quotes, commas and line breaks.
  - The print layout was checked.
