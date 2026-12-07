# NDS Colour Foundation V2: Proposal

## Status

**Read-only proposal for design review. Nothing has been changed:**
- No Figma variable, alias, value, collection or component.
- No Fix / Preview component.
- No published library.
- No repository or production code.

## Sources

- **Figma:** canonical NDS / Tokens / Variables library (`RKduL8UHSJyIMVyotTzSZS`).
  - 213 colour variables.
  - Fingerprint 1353698042, identical to the 2026-10-15 export and re-verified on 2026-10-16.
- **Previous proposal:** Semantic Pairing Audit (SPA-001 to SPA-027) and FIX-01 to FIX-18 (2026-10-15), with Figma page "correction".
- **Brand guidelines:**

  | Brand | File | Pages used |
  |---|---|---|
  | Fortuna | `Fortuna visual toolkit 2026_ver4` | p.12 palette, p.15-16 CTA |
  | Casa | `Casa_Visual identity 2024` | p.6 colours, p.11-13 usage |
  | PSK | `PSK 2025-Toolkit` | p.18-19 palette, p.24-31 usage |
  | LobBet | `LOB Visual Identity Toolkit 8` | p.25-26 palette, p.31-36 usage |

## Method

- **Coverage:** the same 62 semantic pairings in the same 7 brand/theme modes (434 checks).
- **Resolution:** every alias is resolved recursively.
- **Contrast:** WCAG 2.x.
  - Normal text 4.5:1, large text and non-text 3:1.
  - Ratios are compared unrounded and shown truncated.
- **Translucent backgrounds:** estimated over `surface/primary` and `background/base`, and reported as context-dependent, never as a universal pass.
- **Scenarios:**
  - **CURRENT:** the Figma variables as they are today.
  - **PREVIOUS:** yesterday's value changes, including the drawn design-decision options.
  - **V2:** this proposal.
- **Reproducible:**
  - `node tools/v2/violet.mjs` generates the violet scale.
  - `node tools/v2/build-v2.mjs` builds the proposal data.
  - Results are shown in the Colour Explorer, tab "Foundation V2".

---

## A. Official Brand Colour Alignment

All official values listed in the brief match the toolkits exactly.

### Fortuna

| Official colour | Official value | Role in the toolkit | Current NDS | Classification |
|---|---|---|---|---|
| Fortuna Yellow | #FFDB01 | Primary | `palette/brand/ftn-primary` #FFDB01 | Matches |
| Warm Yellow | #FFBD0B | Gradient partner only | `ftn-primary-dark` #E8B20B, `ftn-sub-header` #FAC228 | Missing official colour |
| Electric Violet | #5507DA | Secondary: typography, graphics, CTA body | none (proposed `palette/violet/40`) | Missing official colour |
| Dark Violet | #260C60 | Secondary: typography, graphics | none (proposed `palette/violet/10`) | Missing official colour |
| *(not in 2026)* | #0125FF | No blue in the 2026 toolkit | `ftn-secondary` (+ dark, light) | Requires design decision |

### Casa

The Casa guide does not name its colours; the names below are descriptive.

| Official colour | Official value | Role in the toolkit | Current NDS | Classification |
|---|---|---|---|---|
| Red | #ED1C24 | Brand red, red overlay | `casa-primary` #D2252A, `casa-primary-light` #F02A30 | **Potential approved UI variant** |
| Yellow | #FFEC00 | Headline colour on red | none | Missing official colour |

### PSK

| Official colour | Official value | Role in the toolkit | Current NDS | Classification |
|---|---|---|---|---|
| Palatinate Blue | #1726E0 | Core tone | `psk-primary` #1752BF | Confirmed brand mismatch |
| Deep Blue | #011471 | Core tone; best background for red text | `psk-primary-dark` #1447A6 | Requires design decision |
| Bright Red | #FF0013 | Core tone; highlight and CTA | `psk-secondary` #EB0011 | Confirmed brand mismatch |
| Snow White | #FFFFFF | Swatch | `palette/base/white` | Matches (reuses global white) |

### LobBet

| Official colour | Official value | Role in the toolkit | Current NDS | Classification |
|---|---|---|---|---|
| LOB Green | #0F2E22 | Primary: background | `lob-green` | Matches |
| Mint Green | #4CE588 | Primary: organic social | `lob-mint` | Matches |
| Lime Green | #D2F973 | Primary; gradient with Mint | none | Missing official colour |
| Light Green | #CCF8E1 | Secondary: subheadline | none | Missing official colour |
| Coral Red | #FF5353 | Secondary: CTA, key values | none | Missing official colour |
| *(not in the toolkit)* | #1B8751 | n/a | `lob-primary` (+ dark, light) | Requires design decision |

### What-if results

What happens if each primitive is aligned, re-checked across all 434 checks:

| Change | Result |
|---|---|
| `casa-primary` to #ED1C24 | **Breaks 10** text checks. White on red drops from 5.20 to 4.38:1, affecting on-brand, on-active, on-selected, and selected and active text in CP Light. |
| `psk-primary` to #1726E0 | Breaks 0. Changes 16 ratios; white on Palatinate is 8.78:1. |
| `psk-primary-dark` to #011471 | Breaks 0. A large visual change to the PSK hover and brand-dark surfaces. |
| `psk-secondary` to #FF0013 | Breaks 0. No semantic token aliases it. |
| `ftn-primary-dark` to #FFBD0B | Breaks 0. Changes 2 ratios. |

**Recommendations:**
- Keep `casa-primary` and document it as an accessibility variant of Casa Red.
- Align `psk-secondary` (safe).
- Treat `psk-primary` alignment as a design decision.
- Do not change existing token names.

## B. Proposed Violet Scale

**New `palette/violet`** follows the numbering of the existing scales (10 to 140, 14 steps). **No other scale changes.**

**How it was generated (OKLCH):**
- **Lightness:** follows `palette/blue` step by step.
- **Hue:** interpolates between the two official anchors, from 287 to 285.
- **Chroma:** follows the blue scale's share of the sRGB gamut, raised to match the Electric Violet saturation.
- **Official colours:** kept exactly at their nearest lightness step.

| Step | HEX | Origin | White text on it | As text on #22222A | As text on white |
|---|---|---|---|---|---|
| 10 | #260C60 | **Dark Violet (official)** | 16.10 | 1.02 | 16.10 |
| 20 | #410DA4 | generated | 11.54 | 1.36 | 11.54 |
| 30 | #4B0CBF | generated | 9.98 | 1.58 | 9.98 |
| 40 | #5507DA | **Electric Violet (official)** | 8.64 | 1.82 | 8.64 |
| 50 | #600DF3 | generated | 7.37 | 2.14 | 7.37 |
| 60 | #6519FC | generated | 6.77 | 2.32 | 6.77 |
| 70 | #7352FC | generated | 4.83 | 3.26 | 4.83 |
| 80 | #775FF6 | generated | 4.41 | 3.57 | 4.41 |
| 90 | #7C6CF1 | generated | 3.98 | 3.96 | 3.98 |
| 100 | #897FF2 | generated | 3.29 | 4.79 | 3.29 |
| 110 | #9791F4 | generated | 2.73 | 5.76 | 2.73 |
| 120 | #A6A3F6 | generated | 2.28 | 6.90 | 2.28 |
| 130 | #B7B6F8 | generated | 1.89 | 8.31 | 1.89 |
| 140 | #ECEDFD | generated | 1.16 | 13.60 | 1.16 |

**Notes:**
- **Dark mode:** the official violets work only on light surfaces and as fills with white text. On dark surfaces, violet text needs step 110 or lighter.
- **Fortuna CTA:** the official CTA (Electric Violet body, Fortuna Yellow text) is 6.33:1.
- **Adoption:** if a smaller set is preferred, the steps V2 actually uses are 10, 40, 110 and 140.

## C. Revised FIX-01 to FIX-18

Contrast is shown for the first affected mode, as CURRENT → PREVIOUS → V2.

| Fix | Semantic token | Collection | Brand / Theme | Current | Previous | V2 | Contrast | Status | Confidence |
|---|---|---|---|---|---|---|---|---|---|
| FIX-01 | `content/on-active` | Brand | FTN Light | white | base/black | base/black | 1.36 → 15.38 → 15.38 | **KEEP PREVIOUS FIX** | High |
| FIX-02 | `content/selected` | Brand | FTN Light | ftn-primary | ftn-secondary #0125FF | **violet/40 #5507DA** | 1.36 → 7.74 → 8.64 | **DESIGN DECISION REQUIRED** | Medium |
| FIX-03 | 4 hover tokens | Brand | LobBet | lob-primary-light | lob-primary-dark | lob-primary-dark (interim) | 1.94 → 6.11 → 6.11 | **KEEP PREVIOUS FIX** | Medium |
| FIX-04 | `content/on-money` | Brand | All | black | white | white | 3.91 → 5.35 → 5.35 | **KEEP PREVIOUS FIX** | High |
| FIX-05 | `content/on-sub-header` | Brand | CP, LobBet | grey/100 | white | white | 3.92 → 5.20 → 5.20 | **KEEP PREVIOUS FIX** | Medium |
| FIX-06 | `border/selected` | Brand | PSK Dark | psk-primary | psk-primary-light-content | same | 2.25 → 6.50 → 6.50 | **KEEP PREVIOUS FIX** | High |
| FIX-07 | `border/input` | Theme | Dark / Light | grey/60, grey/90 | grey/82, grey/80 | same | 1.32 → 4.07 → 4.07 | **KEEP PREVIOUS FIX** | High |
| FIX-08 | `surface/input` | Theme | Light | grey/110 | grey/120 | same | 4.48 → 4.82 → 4.82 | **KEEP PREVIOUS FIX** | High |
| FIX-09 | `meaning-hover/positive` | Brand | Dark | #119522 | #0D741B | #0D741B (literal) | 3.92 → 5.94 → 5.94 | **KEEP PREVIOUS FIX** | Medium |
| FIX-10 | rule: fill on `surface/brand` | Brand | All | selected / inverted-bw | betslip-badge | betslip-badge; Fortuna CTA alternative | ≥4.53 in all 7 | **REVISE FIX** | Medium |
| FIX-11 | rule: text on `inverted-bw` | Theme | All | primary-inverted | content/primary | content/primary | 1 → 21 → 21 | **KEEP PREVIOUS FIX** | High |
| FIX-12 | `content/on-content-primary` | Theme | All | deprecated, 1:1 | retire | deprecate, scan usage, then retire | n/a | **DEFER** | Medium |
| FIX-13 | rule: tooltip text | Theme | All | content/primary | perma-white | perma-white | ≥7.25 on 9 surfaces × 7 modes | **KEEP PREVIOUS FIX** | High |
| FIX-14 | rule: status text backgrounds | Brand | All | overlay 80% | opaque meaning | opaque for text-bearing components | 3.69 → 5.35 | **DEFER** | Low |
| FIX-15 | `content/offer-badge` as text | Brand | FTN L, CP D, PSK D | badge colours | text-safe steps (option) | Option B: filled badges only | 1.41 → 5.35 | **DESIGN DECISION REQUIRED** | Medium |
| FIX-16 | `border/brand` | Brand | FTN Light, PSK Dark | ftn-primary, psk-primary | ftn-secondary, light-content | **violet/40**, light-content | 1.36 → 7.74 → 8.64 | **REPLACE WITH V2 SOLUTION** | Medium |
| FIX-17 | `content/selected`, `content/active` | Brand | CP Dark | ftn-primary (cross-brand) | red/110 (option) | **new `palette/brand/casa-yellow` #FFEC00** | 11.56 → 5.72 → 12.96 | **REPLACE WITH V2 SOLUTION** | Medium |
| FIX-18 | `meaning/live` | Brand | All | one token, two roles | mk-content-live for dots | split the roles (no token created) | 2.94 (unchanged) | **DESIGN DECISION REQUIRED** | Medium |

### Reasons for the main changes from yesterday

**FIX-02 and FIX-16:** blue is retired and violet is proposed.
- Fortuna 2026 contains no blue, so yesterday's `ftn-secondary` (#0125FF) would introduce a retired brand colour.
- Electric Violet is the official secondary "used in typography, graphics and CTA buttons" and passes 8.64:1 on white.
- Violet is not automatically the right selected-state colour. Brand must confirm violet as the FTN Light accent.
- FTN Dark keeps Fortuna Yellow, because violet fails on dark surfaces (1.82:1).

**FIX-17:** Casa Yellow replaces the Fortuna alias.
- CP Dark's yellow accent was probably intentional, and the Casa guide has its own yellow (#FFEC00, headlines on red).
- Pointing to it keeps the look (12.96:1) and removes the cross-brand alias.
- Casa Red is not used here because it is only 2.9:1 on dark.
- This requires approving one new primitive.

**FIX-10:** confirmed and extended.
- `betslip-badge` passes against every brand header, at 4.53:1 or higher.
- For Fortuna, the official CTA (Electric Violet with Fortuna Yellow text, 6.33:1) is the brand-aligned option. It would need a reviewed semantic token.

**FIX-12 and FIX-14:** deferred, not rejected. Each needs evidence first:
- FIX-12 needs a consumer usage scan.
- FIX-14 needs a component usage review.

**FIX-03 and FIX-05:** kept, but they depend on LobBet and Casa brand-surface decisions (V2-05, V2-02).

## D. Additional issues found during V2 validation

| ID | Severity | Issue | Recommendation | Status |
|---|---|---|---|---|
| V2-01 | High | FTN Light still uses the retired blue in `content/active` and `border/selected` (and the wc-ako gradient). | Move FTN Light `content/selected`, `content/active`, `border/selected` and `border/brand` together to `violet/40`. | DESIGN DECISION REQUIRED |
| V2-02 | High | Aligning `casa-primary` to official Casa Red breaks 10 checks. | Reject the alignment; document #D2252A as an accessibility variant. | REJECT |
| V2-03 | Medium | `psk-primary` is not Palatinate Blue. | Alignment breaks 0 checks but is visible on every PSK brand surface. | DESIGN DECISION REQUIRED |
| V2-04 | Low | `psk-secondary` is not Bright Red. | Align to #FF0013; no semantic impact. | REPLACE WITH V2 SOLUTION |
| V2-05 | Medium | LobBet brand surfaces use a non-official green (#1B8751; white text only 4.53:1). | Decide whether LobBet brand surfaces move to Mint with LOB Green text (8.97:1). | DESIGN DECISION REQUIRED |
| V2-06 | Low | Official colours missing from the palette: Warm Yellow, Casa Yellow, Palatinate, Deep Blue, Lime, Light Green, Coral. | Add only where a semantic role needs them. | DEFER |
| V2-07 | Medium | Official violets fail on dark surfaces. | Dark accents stay Fortuna Yellow; violet text in Dark needs violet/110+. | DESIGN DECISION REQUIRED |

## E. Complete contrast regression results

### Scenarios

| Scenario | Failing checks (of 434) | Compared with CURRENT |
|---|---|---|
| CURRENT | 90 | n/a |
| PREVIOUS | 53 | fixes 37, breaks 0 |
| V2 | 53 | fixes 37, breaks 0 |

### Other comparisons

- **PREVIOUS to V2:** 6 ratios change (the FTN Light accent and CP Dark yellow). Nothing is newly broken, and every change still passes.
- **PSK Palatinate alignment on top of V2:** 16 ratio changes, 0 broken.

### Why 53 checks still fail in V2

All 53 are accounted for, and none is an unexplained regression:

| Checks | Reason |
|---|---|
| 21 | Combinations that a usage rule says not to use: on-content-primary (FIX-12), primary-inverted on inverted-bw (FIX-11), surface/selected on surface/brand (FIX-10). |
| 7 | `inverted-bw` on `surface/primary`. Not a real pairing; recorded for completeness. |
| 7 | Disabled text. WCAG-exempt; informational. |
| 12 | Translucent overlays (tooltip and status overlays). Context-dependent estimates, covered by FIX-13 and FIX-14. |
| 4 | `meaning/live` as a dot. Waiting on the FIX-18 decision. |
| 2 | `inverted-bw` fill on the brand header. Covered by the FIX-10 rule. |

The per-pairing, per-mode results for all three scenarios are in the Colour Explorer (Foundation V2, Regression) and in `data/foundation-v2.json`.

### Unresolved assumptions

- **LobBet:** paired with Theme Dark.
- **Translucent overlays:** assumed to sit on `surface/primary` or `background/base`.
- **Consumer usage:** not scanned outside this library (affects FIX-12 and FIX-14).

## F. Token impact assessment

V2 changes **40 semantic token/mode values**. The full list is in Foundation V2, Token impact.

**New primitives (require approval):**
- `palette/violet/10` to `140`.
- `palette/brand/casa-yellow`.

**Changed aliases (V2 only, beyond the previous proposal):**
- **FTN Light:** `content/selected`, `content/active`, `border/selected` and `border/brand` change to `violet/40`. This affects selected and active text, selected borders, and the brand border.
- **CP Dark:** `content/selected` and `content/active` change to `casa-yellow`.

**Primitive value change (low risk):** `psk-secondary` changes to #FF0013, with no semantic aliases.

**No token is renamed, merged or deleted.** The grey steps (including 62, 64, 66, 82, 84), the alpha colours, `palette/badge` and global black and white are untouched.

## G. Prioritised implementation plan (after approval)

1. **Low-risk fixes with no regressions:**
   - FIX-01 (on-active FTN Light)
   - FIX-04 (on-money)
   - FIX-06 (PSK Dark border)
   - FIX-07 (input border)
   - FIX-08 (input surface)
   - FIX-09 (positive hover)
   - FIX-03 and FIX-05 as interim fixes
   - Usage rules FIX-11 and FIX-13 in documentation
2. **Brand decisions** (workshop):
   - Approve violet as the FTN Light accent (FIX-02, FIX-16, V2-01) and the violet scale.
   - Approve Casa Yellow for CP Dark (FIX-17).
   - Decide PSK Palatinate alignment (V2-03) and the LobBet brand surface (V2-05).
3. **Add approved primitives:** `palette/violet/*`, `palette/brand/casa-yellow`, and align `psk-secondary`. Then apply the dependent aliases.
4. **Evidence first:**
   - Consumer usage scan for `on-content-primary` (FIX-12).
   - Component review for status overlays (FIX-14).
   - Role split for live (FIX-18).
   - Offer-badge decision (FIX-15).
5. **Re-run the audit** after each step (`node tools/build-data.mjs`, `node tools/build-audit.mjs`, `node tools/v2/build-v2.mjs`), then publish.

## Figma Fix / Preview review (Phase 7)

The existing evidence on page "correction" is intact:
- **Cards:** 18 cards.
- **Swatches:** 26 component instances plus 10 frames.
- **Bindings:** the before swatches bind current semantic variables with explicit Brand/Theme modes, and the after swatches bind the proposed palette variables.

Three cards no longer show the V2 recommendation:

| Card | After swatch today | V2 recommendation |
|---|---|---|
| FIX-02 | `ftn-secondary` | `violet/40` |
| FIX-16 | `ftn-secondary` | `violet/40` |
| FIX-17 | `red/110` | `casa-yellow` |

**Recommendation:**
- **Keep** yesterday's cards as evidence.
- **After approval,** add separate "V2 Draft" cards for these three.
- **Bindings:** the violet and Casa Yellow primitives don't exist in Figma yet, so V2 Draft after-swatches would have to use literal colours until the primitives are added.

No previews were created or modified in this step.
