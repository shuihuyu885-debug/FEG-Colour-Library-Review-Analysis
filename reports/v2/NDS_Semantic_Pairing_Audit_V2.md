# NDS Semantic Colour Pairing Audit (V2 library (latest))

Source: NDS / Tokens / Variables library (`RKduL8UHSJyIMVyotTzSZS`), variables exported 2026-10-19 09:20 UTC. Report built 2026-10-19 10:00 UTC.
Read-only audit. Nothing in Figma was changed. Findings are inputs for a design workshop, not decisions.

## Summary

- Pairings audited: 66 (Confirmed pairing: 18, Strong candidate: 40, Needs design review: 8)
- Outcome: Passes everywhere: 50; Context-dependent (estimates pass): 4; Context-dependent (estimates fail in some): 4; Fails in every brand/theme: 5; Fails in specific brands: 3
- Findings: 12 (High 4, Medium 4, Low 4)
- By category: B. Wrong token value / alias: 1; C. Invalid colour pairing: 3; D. Cross-brand / theme inconsistency: 3; E. Requires design decision: 5

## Method

- Values resolved from the current Figma variables (Base, Theme, Brand) per brand/theme context.
- WCAG 2.x relative luminance. Text: AA 4.5:1, AA large 3:1, AAA 7:1, AAA large 4.5:1. Non-text: 3:1.
- Translucent foregrounds are composited over the background (exact).
- Translucent backgrounds are context-dependent: estimated over color/background/base and color/surface/primary, never treated as an absolute pass.
- Identical Dark/Light values are recorded but not treated as errors on their own.

## Prioritised findings

| ID | Severity | Type | Token pair | Brand / Theme failing | Values | Lowest ratio | Category | Confidence |
|---|---|---|---|---|---|---|---|---|
| SPA-001 | High | Confirmed failure | `color/content/on-content-primary` on `color/content/primary` | FTN Dark, FTN Light, CP Dark, CP Light, PSK Dark, PSK Light, LobBet | FTN Dark: #FFFFFF on #FFFFFF (1:1)<br>FTN Light: #000000 on #000000 (1:1)<br>CP Dark: #FFFFFF on #FFFFFF (1:1)<br>+4 more | 1 | B. Wrong token value / alias | High |
| SPA-002 | High | Confirmed failure | `color/content/primary-inverted` on `color/surface/inverted-bw` | FTN Dark, FTN Light, CP Dark, CP Light, PSK Dark, PSK Light, LobBet | FTN Dark: #000000 on #000000 (1:1)<br>FTN Light: #FFFFFF on #FFFFFF (1:1)<br>CP Dark: #000000 on #000000 (1:1)<br>+4 more | 1 | C. Invalid colour pairing | High |
| SPA-003 | High | Confirmed failure | `color/content/offer-badge` on `color/surface/primary` | CP Dark, PSK Dark | CP Dark: #256FD2 on #22222A (3.21:1)<br>PSK Dark: #DD3107 on #22222A (3.39:1) | 3.21 | D. Cross-brand / theme inconsistency | Medium |
| SPA-004 | High | Hypothesis requiring design review | `color/content/primary` on `color/surface/inverted-bw` | None (see hypothesis) | See evidence | 21 | E. Requires design decision | Medium |
| SPA-005 | Medium | Confirmed failure | `color/surface/selected` on `color/surface/brand` | FTN Dark, FTN Light, CP Dark, CP Light, PSK Dark, PSK Light, LobBet | FTN Dark: #FFDB01 on #FFDB01 (1:1)<br>FTN Light: #FFDB01 on #FFDB01 (1:1)<br>CP Dark: #D2252A on #D2252A (1:1)<br>+4 more | 1 | C. Invalid colour pairing | High |
| SPA-006 | Medium | Confirmed failure | `color/surface/inverted-bw` on `color/surface/primary` | FTN Dark, FTN Light, CP Dark, CP Light, PSK Dark, PSK Light, LobBet | FTN Dark: #000000 on #22222A (1.33:1)<br>FTN Light: #FFFFFF on #FFFFFF (1:1)<br>CP Dark: #000000 on #22222A (1.33:1)<br>+4 more | 1 | C. Invalid colour pairing | Medium |
| SPA-007 | Medium | Confirmed failure | `color/meaning/live` on `color/surface/primary` | FTN Light, CP Dark, PSK Dark, LobBet | FTN Light: #FFDB01 on #FFFFFF (1.36:1)<br>CP Dark: #0E7C1D on #22222A (2.94:1)<br>PSK Dark: #0E7C1D on #22222A (2.94:1)<br>+1 more | 1.36 | D. Cross-brand / theme inconsistency | Medium |
| SPA-008 | Medium | Confirmed failure | `color/surface/inverted-bw` on `color/surface/brand` | FTN Light, PSK Dark | FTN Light: #FFFFFF on #FFDB01 (1.36:1)<br>PSK Dark: #000000 on #1752BF (2.99:1) | 1.36 | D. Cross-brand / theme inconsistency | Medium |
| SPA-009 | Low | Hypothesis (context-dependent) | `color/content/primary` on `color/overlay/tooltip-default` | FTN Light, CP Light, PSK Light | FTN Light: #000000 on #141419 @ 80% (2:1)<br>CP Light: #000000 on #141419 @ 80% (2:1)<br>PSK Light: #000000 on #141419 @ 80% (2:1) | 2 | E. Requires design decision | Low |
| SPA-010 | Low | Hypothesis (context-dependent) | `color/content/on-positive` on `color/overlay/positive` | FTN Light, CP Light, PSK Light | FTN Light: #FFFFFF on #0E7C1D @ 80% (3.69:1)<br>CP Light: #FFFFFF on #0E7C1D @ 80% (3.69:1)<br>PSK Light: #FFFFFF on #0E7C1D @ 80% (3.69:1) | 3.69 | E. Requires design decision | Low |
| SPA-011 | Low | Hypothesis (context-dependent) | `color/content/on-info` on `color/overlay/info` | FTN Light, CP Light, PSK Light | FTN Light: #FFFFFF on #1661C4 @ 80% (3.97:1)<br>CP Light: #FFFFFF on #1661C4 @ 80% (3.97:1)<br>PSK Light: #FFFFFF on #1661C4 @ 80% (3.97:1) | 3.97 | E. Requires design decision | Low |
| SPA-012 | Low | Hypothesis (context-dependent) | `color/content/on-negative` on `color/overlay/error` | FTN Light, CP Light, PSK Light | FTN Light: #FFFFFF on #C42D16 @ 80% (4.09:1)<br>CP Light: #FFFFFF on #C42D16 @ 80% (4.09:1)<br>PSK Light: #FFFFFF on #C42D16 @ 80% (4.09:1) | 4.09 | E. Requires design decision | Low |

## Finding details

### SPA-001: color/content/on-content-primary on color/content/primary

- Severity: High · Type: Confirmed failure · Category: B. Wrong token value / alias · Confidence: High
- Pairing: Confirmed pairing · text · Fails in every brand/theme
- Root cause hypothesis: Foreground and background resolve to the same colour (FTN Dark #FFFFFF, FTN Light #000000, CP Dark #FFFFFF, CP Light #000000, PSK Dark #FFFFFF, PSK Light #000000, LobBet #FFFFFF).
- Evidence:
  - FTN Dark: color/content/on-content-primary #FFFFFF on color/content/primary #FFFFFF = 1:1 (color/content/on-content-primary > palette/base/white on color/content/primary > palette/base/white)
  - FTN Light: color/content/on-content-primary #000000 on color/content/primary #000000 = 1:1 (color/content/on-content-primary > palette/base/black on color/content/primary > palette/base/black)
  - CP Dark: color/content/on-content-primary #FFFFFF on color/content/primary #FFFFFF = 1:1 (color/content/on-content-primary > palette/base/white on color/content/primary > palette/base/white)
  - CP Light: color/content/on-content-primary #000000 on color/content/primary #000000 = 1:1 (color/content/on-content-primary > palette/base/black on color/content/primary > palette/base/black)
  - PSK Dark: color/content/on-content-primary #FFFFFF on color/content/primary #FFFFFF = 1:1 (color/content/on-content-primary > palette/base/white on color/content/primary > palette/base/white)
  - PSK Light: color/content/on-content-primary #000000 on color/content/primary #000000 = 1:1 (color/content/on-content-primary > palette/base/black on color/content/primary > palette/base/black)
  - LobBet: color/content/on-content-primary #FFFFFF on color/content/primary #FFFFFF = 1:1 (color/content/on-content-primary > palette/base/white on color/content/primary > palette/base/white)
- Recommended next step: Either the foreground value is wrong for this pairing or the token is not meant for this surface; decide with design.
- Review status: Not reviewed

### SPA-002: color/content/primary-inverted on color/surface/inverted-bw

- Severity: High · Type: Confirmed failure · Category: C. Invalid colour pairing · Confidence: High
- Pairing: Strong candidate · text · Fails in every brand/theme
- Root cause hypothesis: Foreground and background resolve to the same colour (FTN Dark #000000, FTN Light #FFFFFF, CP Dark #000000, CP Light #FFFFFF, PSK Dark #000000, PSK Light #FFFFFF, LobBet #000000).
- Evidence:
  - FTN Dark: color/content/primary-inverted #000000 on color/surface/inverted-bw #000000 = 1:1 (color/content/primary-inverted > palette/base/black on color/surface/inverted-bw > palette/base/black)
  - FTN Light: color/content/primary-inverted #FFFFFF on color/surface/inverted-bw #FFFFFF = 1:1 (color/content/primary-inverted > palette/base/white on color/surface/inverted-bw > palette/base/white)
  - CP Dark: color/content/primary-inverted #000000 on color/surface/inverted-bw #000000 = 1:1 (color/content/primary-inverted > palette/base/black on color/surface/inverted-bw > palette/base/black)
  - CP Light: color/content/primary-inverted #FFFFFF on color/surface/inverted-bw #FFFFFF = 1:1 (color/content/primary-inverted > palette/base/white on color/surface/inverted-bw > palette/base/white)
  - PSK Dark: color/content/primary-inverted #000000 on color/surface/inverted-bw #000000 = 1:1 (color/content/primary-inverted > palette/base/black on color/surface/inverted-bw > palette/base/black)
  - PSK Light: color/content/primary-inverted #FFFFFF on color/surface/inverted-bw #FFFFFF = 1:1 (color/content/primary-inverted > palette/base/white on color/surface/inverted-bw > palette/base/white)
  - LobBet: color/content/primary-inverted #000000 on color/surface/inverted-bw #000000 = 1:1 (color/content/primary-inverted > palette/base/black on color/surface/inverted-bw > palette/base/black)
- Recommended next step: Likely not a valid pairing; confirm the intended foreground for this surface.
- Review status: Not reviewed

### SPA-003: color/content/offer-badge on color/surface/primary

- Severity: High · Type: Confirmed failure · Category: D. Cross-brand / theme inconsistency · Confidence: Medium
- Pairing: Strong candidate · text · Fails in specific brands
- Root cause hypothesis: color/content/offer-badge (Brand) changes per brand while color/surface/primary (Theme) does not; the combination only fails where the brand colour lands too close to the neutral. All failing contexts still pass large-text AA (3:1), so the pairing is only acceptable for large or bold text.
- Evidence:
  - CP Dark: color/content/offer-badge #256FD2 on color/surface/primary #22222A = 3.21:1 (color/content/offer-badge > palette/badge/blue on color/surface/primary > palette/grey/40)
  - PSK Dark: color/content/offer-badge #DD3107 on color/surface/primary #22222A = 3.39:1 (color/content/offer-badge > palette/badge/red on color/surface/primary > palette/grey/40)
  - Works in FTN Dark (11.19:1), FTN Light (6.63:1), CP Light (4.9:1), PSK Light (4.64:1), LobBet (9.67:1)
- Recommended next step: Design decision: either add brand-aware variants for this use, restrict where the brand token can be used, or accept a brand-specific exception.
- Review status: Not reviewed

### SPA-004: color/content/primary on color/surface/inverted-bw

- Severity: High · Type: Hypothesis requiring design review · Category: E. Requires design decision · Confidence: Medium
- Pairing: Needs design review · text · Reported issue investigation
- Root cause hypothesis: The text pairing itself is not the failure: both tokens are Theme tokens, so they cannot differ by brand, and they resolve to black/white at 21:1 in all seven contexts. The reported FTN-works / PSK-fails behaviour most likely comes from (1) the inverted-bw fill sitting on a brand surface, where it fails 3:1 against the PSK Dark and FTN Light headers, or (2) PSK files binding the same-named variables from the separate "PSK New color - VL (Brand version)" library rather than canonical NDS.
- Evidence:
  - Current Figma: color/surface/inverted-bw (Theme) Dark > palette/base/black, Light > palette/base/white; color/content/primary (Theme) Dark > palette/base/white, Light > palette/base/black. 21:1 in every context.
  - Name check: inverted-bw follows the theme (black in Dark, white in Light) rather than inverting it; content/primary-inverted resolves to the same values as inverted-bw (1:1 if paired by name).
  - 2026-10-14 Register Button audit: inverted-bw fill vs brand header fails 3:1 in FTN Light (1.36:1) and PSK Dark (2.99:1).
  - Library search: a separate library "PSK New color - VL (Brand version)" publishes variables with the same names (color/surface/inverted-bw key e16b7078..., color/content/primary key 6135029b...). Their values could not be read without importing them, which this read-only audit does not do.
  - Published vs current: the published NDS library still lists color-perma/content/primary (key 186e19cb...), which no longer exists in the current file; consumers may be using a stale published version.
- Recommended next step: In the reported PSK screen, inspect which library the two variables come from and which Brand/Theme modes the frame sets. If canonical NDS: treat as a fill-on-brand-header problem (non-text 3:1) and decide on a brand-aware inverted fill. If the PSK library: align or retire the parallel variables.
- Review status: Not reviewed

### SPA-005: color/surface/selected on color/surface/brand

- Severity: Medium · Type: Confirmed failure · Category: C. Invalid colour pairing · Confidence: High
- Pairing: Needs design review · non-text · Fails in every brand/theme
- Root cause hypothesis: Foreground and background resolve to the same colour (FTN Dark #FFDB01, FTN Light #FFDB01, CP Dark #D2252A, CP Light #D2252A, PSK Dark #1752BF, PSK Light #1752BF, LobBet #1B8751).
- Evidence:
  - FTN Dark: color/surface/selected #FFDB01 on color/surface/brand #FFDB01 = 1:1 (color/surface/selected > palette/brand/ftn-primary on color/surface/brand > palette/brand/ftn-primary)
  - FTN Light: color/surface/selected #FFDB01 on color/surface/brand #FFDB01 = 1:1 (color/surface/selected > palette/brand/ftn-primary on color/surface/brand > palette/brand/ftn-primary)
  - CP Dark: color/surface/selected #D2252A on color/surface/brand #D2252A = 1:1 (color/surface/selected > palette/brand/casa-primary on color/surface/brand > palette/brand/casa-primary)
  - CP Light: color/surface/selected #D2252A on color/surface/brand #D2252A = 1:1 (color/surface/selected > palette/brand/casa-primary on color/surface/brand > palette/brand/casa-primary)
  - PSK Dark: color/surface/selected #1752BF on color/surface/brand #1752BF = 1:1 (color/surface/selected > palette/brand/psk-primary on color/surface/brand > palette/brand/psk-primary)
  - PSK Light: color/surface/selected #1752BF on color/surface/brand #1752BF = 1:1 (color/surface/selected > palette/brand/psk-primary on color/surface/brand > palette/brand/psk-primary)
  - LobBet: color/surface/selected #1B8751 on color/surface/brand #1B8751 = 1:1 (color/surface/selected > palette/brand/lob-primary on color/surface/brand > palette/brand/lob-primary)
- Recommended next step: Likely not a valid pairing; confirm the intended foreground for this surface.
- Review status: Not reviewed

### SPA-006: color/surface/inverted-bw on color/surface/primary

- Severity: Medium · Type: Confirmed failure · Category: C. Invalid colour pairing · Confidence: Medium
- Pairing: Needs design review · non-text · Fails in every brand/theme
- Root cause hypothesis: The combination fails in every brand and theme; it is probably not an intended pairing.
- Evidence:
  - FTN Dark: color/surface/inverted-bw #000000 on color/surface/primary #22222A = 1.33:1 (color/surface/inverted-bw > palette/base/black on color/surface/primary > palette/grey/40)
  - FTN Light: color/surface/inverted-bw #FFFFFF on color/surface/primary #FFFFFF = 1:1 (color/surface/inverted-bw > palette/base/white on color/surface/primary > palette/base/white)
  - CP Dark: color/surface/inverted-bw #000000 on color/surface/primary #22222A = 1.33:1 (color/surface/inverted-bw > palette/base/black on color/surface/primary > palette/grey/40)
  - CP Light: color/surface/inverted-bw #FFFFFF on color/surface/primary #FFFFFF = 1:1 (color/surface/inverted-bw > palette/base/white on color/surface/primary > palette/base/white)
  - PSK Dark: color/surface/inverted-bw #000000 on color/surface/primary #22222A = 1.33:1 (color/surface/inverted-bw > palette/base/black on color/surface/primary > palette/grey/40)
  - PSK Light: color/surface/inverted-bw #FFFFFF on color/surface/primary #FFFFFF = 1:1 (color/surface/inverted-bw > palette/base/white on color/surface/primary > palette/base/white)
  - LobBet: color/surface/inverted-bw #000000 on color/surface/primary #22222A = 1.33:1 (color/surface/inverted-bw > palette/base/black on color/surface/primary > palette/grey/40)
- Recommended next step: Decide whether this pairing should exist; if yes, choose a foreground that meets the threshold.
- Review status: Not reviewed

### SPA-007: color/meaning/live on color/surface/primary

- Severity: Medium · Type: Confirmed failure · Category: D. Cross-brand / theme inconsistency · Confidence: Medium
- Pairing: Strong candidate · non-text · Fails in specific brands
- Root cause hypothesis: color/meaning/live (Brand) changes per brand while color/surface/primary (Theme) does not; the combination only fails where the brand colour lands too close to the neutral.
- Evidence:
  - FTN Light: color/meaning/live #FFDB01 on color/surface/primary #FFFFFF = 1.36:1 (color/meaning/live > palette/brand/ftn-primary on color/surface/primary > palette/base/white)
  - CP Dark: color/meaning/live #0E7C1D on color/surface/primary #22222A = 2.94:1 (color/meaning/live > palette/green/20 on color/surface/primary > palette/grey/40)
  - PSK Dark: color/meaning/live #0E7C1D on color/surface/primary #22222A = 2.94:1 (color/meaning/live > palette/green/20 on color/surface/primary > palette/grey/40)
  - LobBet: color/meaning/live #0E7C1D on color/surface/primary #22222A = 2.94:1 (color/meaning/live > palette/green/20 on color/surface/primary > palette/grey/40)
  - Works in FTN Dark (11.56:1), CP Light (5.35:1), PSK Light (5.35:1)
- Recommended next step: Design decision: either add brand-aware variants for this use, restrict where the brand token can be used, or accept a brand-specific exception.
- Review status: Not reviewed

### SPA-008: color/surface/inverted-bw on color/surface/brand

- Severity: Medium · Type: Confirmed failure · Category: D. Cross-brand / theme inconsistency · Confidence: Medium
- Pairing: Needs design review · non-text · Fails in specific brands
- Root cause hypothesis: color/surface/brand (Brand) changes per brand while color/surface/inverted-bw (Theme) does not; the combination only fails where the brand colour lands too close to the neutral.
- Evidence:
  - FTN Light: color/surface/inverted-bw #FFFFFF on color/surface/brand #FFDB01 = 1.36:1 (color/surface/inverted-bw > palette/base/white on color/surface/brand > palette/brand/ftn-primary)
  - PSK Dark: color/surface/inverted-bw #000000 on color/surface/brand #1752BF = 2.99:1 (color/surface/inverted-bw > palette/base/black on color/surface/brand > palette/brand/psk-primary)
  - Works in FTN Dark (15.38:1), CP Dark (4.03:1), CP Light (5.2:1), PSK Light (7.01:1), LobBet (4.63:1)
- Recommended next step: Design decision: either add brand-aware variants for this use, restrict where the brand token can be used, or accept a brand-specific exception.
- Review status: Not reviewed

### SPA-009: color/content/primary on color/overlay/tooltip-default

- Severity: Low · Type: Hypothesis (context-dependent) · Category: E. Requires design decision · Confidence: Low
- Pairing: Needs design review · text · Context-dependent (estimates fail in some)
- Root cause hypothesis: Translucent background: the real contrast depends on what sits behind it. Estimates over background/base and surface/primary fall below the threshold in some contexts.
- Evidence:
  - FTN Light: 2:1 over color/background/base, 2.13:1 over color/surface/primary
  - CP Light: 2:1 over color/background/base, 2.13:1 over color/surface/primary
  - PSK Light: 2:1 over color/background/base, 2.13:1 over color/surface/primary
- Recommended next step: Check the component in its real context; document the surfaces this fill may sit on.
- Review status: Not reviewed

### SPA-010: color/content/on-positive on color/overlay/positive

- Severity: Low · Type: Hypothesis (context-dependent) · Category: E. Requires design decision · Confidence: Low
- Pairing: Strong candidate · text · Context-dependent (estimates fail in some)
- Root cause hypothesis: Translucent background: the real contrast depends on what sits behind it. Estimates over background/base and surface/primary fall below the threshold in some contexts.
- Evidence:
  - FTN Light: 3.89:1 over color/background/base, 3.69:1 over color/surface/primary
  - CP Light: 3.89:1 over color/background/base, 3.69:1 over color/surface/primary
  - PSK Light: 3.89:1 over color/background/base, 3.69:1 over color/surface/primary
- Recommended next step: Check the component in its real context; document the surfaces this fill may sit on.
- Review status: Not reviewed

### SPA-011: color/content/on-info on color/overlay/info

- Severity: Low · Type: Hypothesis (context-dependent) · Category: E. Requires design decision · Confidence: Low
- Pairing: Strong candidate · text · Context-dependent (estimates fail in some)
- Root cause hypothesis: Translucent background: the real contrast depends on what sits behind it. Estimates over background/base and surface/primary fall below the threshold in some contexts.
- Evidence:
  - FTN Light: 4.18:1 over color/background/base, 3.97:1 over color/surface/primary
  - CP Light: 4.18:1 over color/background/base, 3.97:1 over color/surface/primary
  - PSK Light: 4.18:1 over color/background/base, 3.97:1 over color/surface/primary
- Recommended next step: Check the component in its real context; document the surfaces this fill may sit on.
- Review status: Not reviewed

### SPA-012: color/content/on-negative on color/overlay/error

- Severity: Low · Type: Hypothesis (context-dependent) · Category: E. Requires design decision · Confidence: Low
- Pairing: Strong candidate · text · Context-dependent (estimates fail in some)
- Root cause hypothesis: Translucent background: the real contrast depends on what sits behind it. Estimates over background/base and surface/primary fall below the threshold in some contexts.
- Evidence:
  - FTN Light: 4.3:1 over color/background/base, 4.09:1 over color/surface/primary
  - CP Light: 4.3:1 over color/background/base, 4.09:1 over color/surface/primary
  - PSK Light: 4.3:1 over color/background/base, 4.09:1 over color/surface/primary
- Recommended next step: Check the component in its real context; document the surfaces this fill may sit on.
- Review status: Not reviewed

## Pairings that pass in every brand and theme

- `color/content/on-brand` on `color/surface/brand` (text, lowest 4.53:1, Confirmed pairing)
- `color/content/on-brand` on `color/surface-hover/brand` (text, lowest 4.67:1, Strong candidate)
- `color/content/on-brand` on `color/surface/brand-dark` (text, lowest 6.11:1, Strong candidate)
- `color/content/on-sub-header` on `color/surface/brand` (text, lowest 4.53:1, Needs design review)
- `color/content/on-sub-header-active` on `color/surface/sub-header-item` (text, lowest 6.11:1, Strong candidate)
- `color/content/on-active` on `color/surface/active` (text, lowest 4.53:1, Confirmed pairing)
- `color/content/on-active` on `color/surface-hover/active` (text, lowest 4.67:1, Strong candidate)
- `color-perma/content/on-active` on `color-perma/surface/active` (text, lowest 4.53:1, Confirmed pairing)
- `color-perma/content/on-active` on `color-perma/surface/active-hover` (text, lowest 4.67:1, Strong candidate)
- `color/content/active` on `color/surface/primary` (text, lowest 5.2:1, Strong candidate)
- `color/content/on-selected` on `color/surface/selected` (text, lowest 4.53:1, Confirmed pairing)
- `color/content/on-selected` on `color/surface-hover/selected` (text, lowest 4.67:1, Strong candidate)
- `color/content/selected` on `color/surface/primary` (text, lowest 5.2:1, Strong candidate)
- `color/content/on-highlighted` on `color/surface/highlighted` (text, lowest 5.35:1, Confirmed pairing)
- `color/content/on-betslip-badge` on `color/surface/betslip-badge` (text, lowest 21:1, Confirmed pairing)
- `color/content/on-notification-badge` on `color/surface/notification-badge` (text, lowest 5.62:1, Confirmed pairing)
- `color/content/on-offer-badge` on `color/surface/offer-badge` (text, lowest 4.64:1, Confirmed pairing)
- `color/content/on-positive` on `color/meaning/positive` (text, lowest 5.35:1, Confirmed pairing)
- `color/content/on-negative` on `color/meaning/negative` (text, lowest 5.62:1, Confirmed pairing)
- `color/content/on-warning` on `color/meaning/warning` (text, lowest 5.5:1, Confirmed pairing)
- `color/content/on-info` on `color/meaning/info` (text, lowest 5.93:1, Confirmed pairing)
- `color/content/on-money` on `color/meaning/money` (text, lowest 5.35:1, Confirmed pairing)
- `color/content/on-win` on `color/meaning/win` (text, lowest 15.38:1, Confirmed pairing)
- `color/content/on-live` on `color/meaning/live` (text, lowest 5.35:1, Confirmed pairing)
- `color/content/on-positive` on `color/meaning-hover/positive` (text, lowest 5.94:1, Strong candidate)
- `color/content/on-negative` on `color/meaning-hover/negative` (text, lowest 4.83:1, Strong candidate)
- `color/content/primary` on `color/surface/primary` (text, lowest 15.78:1, Confirmed pairing)
- `color/content/primary` on `color/background/base` (text, lowest 17.66:1, Strong candidate)
- `color/content/primary` on `color/surface/secondary` (text, lowest 17.67:1, Strong candidate)
- `color/content/primary` on `color/surface/panel` (text, lowest 14.39:1, Strong candidate)
- `color/content/primary` on `color/surface/action` (text, lowest 11.87:1, Strong candidate)
- `color/content/primary` on `color/surface/navigation` (text, lowest 19.27:1, Strong candidate)
- `color/content/primary` on `color/surface/input` (text, lowest 17.66:1, Strong candidate)
- `color/content/secondary` on `color/surface/primary` (text, lowest 9.03:1, Strong candidate)
- `color/content/secondary` on `color/background/base` (text, lowest 7.6:1, Strong candidate)
- `color/content/tertiary` on `color/surface/primary` (text, lowest 5.73:1, Strong candidate)
- `color/content/placeholder` on `color/surface/input` (text, lowest 4.82:1, Strong candidate)
- `color/content/error` on `color/surface/input-error` (text, lowest 5.22:1, Strong candidate)
- `color/content/error` on `color/surface/primary` (text, lowest 6.12:1, Strong candidate)
- `color/content/money` on `color/surface/primary` (text, lowest 5.35:1, Strong candidate)
- `color/content/primary` on `color/surface/inverted-bw` (text, lowest 21:1, Needs design review)
- `color/content/primary-inverted` on `color/content/primary` (text, lowest 21:1, Strong candidate)
- `color/border/selected` on `color/surface/primary` (non-text, lowest 3.03:1, Strong candidate)
- `color/border/brand` on `color/surface/primary` (non-text, lowest 3.03:1, Strong candidate)
- `color/border/active` on `color/surface/primary` (non-text, lowest 15.78:1, Strong candidate)
- `color/border/input` on `color/surface/primary` (non-text, lowest 3.45:1, Strong candidate)
- `color/content/on-safebet` on `color/surface/safebet` (text, lowest 9.08:1, Confirmed pairing)
- `color/content/primary` on `color/surface/safebet` (text, lowest 9.9:1, Strong candidate)
- `color/meaning/safebet` on `color/surface/primary` (text, lowest 6.63:1, Strong candidate)
- `color/meaning/safebet` on `color/surface/safebet` (text, lowest 6.08:1, Strong candidate)
