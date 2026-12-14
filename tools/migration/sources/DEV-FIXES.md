# UDS colour migration: fixes for development

**Extension version:** 3.46.0

**Scope:** the issues found while testing the October colour mapper with the Theme Preview extension, for Fortuna, Casa and PSK, in Dark and Light. Every item can be previewed with the extension in **Round 3** mode, which applies the fix on top of production, so the result can be checked before code changes.

**How to implement:** the extension's CSS uses preview-only techniques (ID-level specificity, `:has()`, variable overrides scoped to a component). Implement each item as written in its "Change to" column, in the component or in the app's token or Tailwind configuration. Do not copy the extension's selectors.

**Evidence:**

| Label | Meaning |
|---|---|
| **Confirmed** | Shown by a diagnostic report on the production page, or by reading the production CSS. |
| **Reproduced** | Seen on the page (screenshot or test report), with the cause traced in the production CSS and reproduced on a local copy of the page. |
| **Precaution** | The issue is real in the token sources, but use on production pages has not been confirmed. |

**Token names:** values are FTN unless stated. Light and Dark come from the NDS Variables library (version of 31 Oct 2026). In code, NDS tokens are used as `rgb(var(--color-…))`, or as `var(--color-…)` for tokens with transparency.

## Summary

| Owner | Items |
|---|---|
| UDS mapper (CDN `uds-mapper`) | M-1 to M-10, M-13, M-15 |
| Mooncake shared components | M-11, M-12, M-14 |
| Token build (`feg-design-tokens`) | T-1 to T-4 |
| SB Offer FE | O-1 to O-7 |
| SB Betting Frontoffice | B-1 to B-3 |
| Ticket Arena FE | A-1 |
| Community (`chat-forum` MFE) | C-1 |
| User profile (`user-profile` MFE) | U-1 and U-2 |
| Swipe & Bet (`swipe-and-bet` MFE) | S-1 |
| MatchMaster (`match-master` MFE) | Q-1 |
| Login dialog (`login-dialog-2` MFE) | L-1 to L-6 |
| Icon assets (`cic-icons`, icon API) | I-1 and I-2 |

---

## UDS mapper (CDN `uds-mapper`, version tested: `1dc73a7a75e7.css`)

The mapper replaces production `mooncake-styles/css/<brand>.css` and points legacy variable names to NDS tokens. The Round 3 mapper in the extension (`css/mapper-r3.css`) contains every change below and can be used as a reference.

| ID | Legacy variable | Today (October mapper) | Change to | Why | Evidence |
|---|---|---|---|---|---|
| M-1 | `--overlay-scrim` | `rgb(var(--color-overlay-scrim))`, which is solid black | `rgb(var(--color-overlay-scrim) / 0.65)` | The NDS token is the triplet `0 0 0`, so the 65% alpha is lost. This affects the betslip loader and the side-bar backdrop. | Reproduced |
| M-2 | `--content-live` | `meaning-live` (yellow) | `rgb(var(--color-content-mk-content-live))` (green #17CF2F) | The live pulse becomes yellow, which is invisible in Light. This was reported by CEA CMS. | Reproduced |
| M-3 | `--overlay-gradient` | `var(--color-overlay-gradient)` (180deg, dark at the top) | `linear-gradient(0deg, rgba(0,0,0,.4) 0%, rgba(0,0,0,0) 100%)` (legacy direction) | Text on banner images loses its dark backing. | Reproduced |
| M-4 | `--surface-offer-card-badge`, `--content-offer-card-badge`, `--border-offer-badge`, `--content-offer-card-badge-active`, `--surface-offer-card-time-badge` | not mapped | `color/surface/offer-badge`, `color/content/offer-badge`, `color/border/offer-badge`, `color/content/on-offer-badge`, `color/surface/mk-offfer-card-time-badge` | Offer badges are not migrated. | Reproduced |
| M-5 | `--border-brand` | `surface-brand` | `rgb(var(--color-border-brand))` | Matches the agreed mapping. | Reproduced |
| M-6 | **67 legacy variables per theme that the mapper does not declare**, for example `--mk-ai-border-*`, `--mk-ako-card`, `--background-ako*`, `--surface-homepage-hero-container`, `--gradient`, `--color-background*`, `--color-statistics-*` | undefined, because the mapper replaces a file with 193 variables but declares only 116 | Keep the production value of every variable the mapper does not map (a pass-through block per brand and theme) | Undefined colours render transparent. This caused UDS reports #1 (the chat ticket INFO chip disappeared) and #2 (ticket arena rows lost contrast). **High priority.** | Reproduced (matches UDS reports #1 and #2) |
| M-7 | `--content-on-active` | `color/content/on-active` (black in FTN Light) | `rgb(var(--color-content-primary-inverted))`. Also set text on the `bg-content-active` / `f-bg-content-active` / `u-bg-content-active` utility classes to `content/primary-inverted` (all brands, both themes). | Legacy `on-active` is text on `content-active`. In Light the betslip tab count badge becomes black on violet #5507DA (APCA Lc 16.7). `primary-inverted` equals the legacy FTN values in both themes. | Reproduced |
| M-8 | `--color-surface-mk-surface-offer-card-badge`, `--color-content-mk-content-offer-card-badge`, `--color-content-mk-content-offer-card-badge-active`, `--color-border-mk-border-offer-badge` | undefined (these names are not in Figma or in the www token build) | Alias them to `--color-surface-offer-badge`, `--color-content-offer-badge`, `--color-content-on-offer-badge`, `--color-border-offer-badge` | Any component using these names shows its offer badge as plain text with no border. See also T-3. | Precaution |
| M-9 | `--border-alpha-white-10/20`, `--border-brand_hover`, `--background-ako-bottom`, `--background-ako-hub-bottom`, `--community-hover`, `--primary-70` | partly unmapped | `color/border/alpha-10` and `-20`; `surface-hover/brand`; `surface/secondary`; `surface/secondary`; `surface-hover/panel`; `rgb(var(--color-surface-primary) / 0.7)` | These are still used by components (time badge, outcome button hover, AKO cards, glassmorphic dialog footer). | Reproduced |
| M-10 | Mapper selector | `.fortuna, .psk, .cp` (specificity 0,1,0) | Declare on theme roots with specificity higher than production's `.<brand>.theme-dark` (0,2,0) | The October extension raised the specificity at injection time. The production mapper needs the same, or its values lose to the production brand block. | Noted in the October extension's code |
| M-13 | `--color-primary` when used as text: `.text-color-primary`, `.f-text-color-primary`, and the `hover:` and `visited:` variants | `rgb(var(--color-surface-brand))` for both fills and text. As link text this is 1.23:1 in FTN Light, 3.04:1 in CP Dark and 2.25:1 in PSK Dark | Keep `--color-primary` as `surface/brand` for fills. Colour the text utilities with `rgb(var(--color-content-active))`. FTN Dark, CP Light and PSK Light keep the same colour. Scope (PA-16921): MyAccount 2FA activation and deactivation, personal settings link, Google linking ("Ajutor", "Najdete zde"), PSK self-exclusion text and the CZ time-out link "zde" (check that these also use `text-color-primary`). Put the link element and its colour on the words that carry the URL ("Setări date personale", "stranici osobne postavke"): this is a markup and translation change. | Legacy `--color-primary` is a brand fill colour, also used for link text (for example across my-account). Legacy CP and PSK Dark declared it empty, so the links were white there. | Confirmed (production CSS and reports). Jira PA-16921. |
| M-15 | Positive green used as text: `.text-positive`, `.text-meaning-positive`, `.f-text-positive` | `meaning/positive` as a text colour, 2.94:1 on Dark surfaces | Dark: text `rgb(var(--color-content-money))` (#35E94D). Surfaces and fills keep `meaning/positive`. | `meaning/positive` is a fill token; as text it fails contrast in Dark. In the extension since Round 2 (R2-I01). | Confirmed |


---

## Mooncake shared components

These components are used on many pages and all brands, so each fix can be made once in the component.

| ID | Where | Today | Change to | Why | Evidence |
|---|---|---|---|---|---|
| M-11 | `--border-tertiary` on the Mooncake secondary button (`.fortuna-button--secondary`, scoped CSS) | `border/tertiary` #141419 in Dark | `transparent` on the button in Dark (variable only, hover and focus rules keep working) | The near-black ring shows on the `surface/action-regular` #363644 fill; legacy #3B3B44 blended in. Same cause as O-2, but this button is the shared Mooncake component, so it can also be fixed once in the component. | Confirmed |
| M-12 | Mooncake switch, off state (`.fortuna-switch__touch-area > span`: track `var(--surface-input)`, knob `var(--surface-action-regular)`) | Dark: track `surface/input` #141419 and knob #363644 on `surface/secondary` #18181E rows, so the switch merges with the row | Dark, off state only: track `rgb(var(--color-surface-panel))` (#292933), knob `rgb(var(--color-content-disabled))` (#64647D). Keep the on, hover and disabled states. | Legacy track #17171B sat on #2E2E38 rows; in NDS the track and the row are almost the same colour. Chosen by the design system owner from a comparison. | Confirmed |
| M-14 | Disabled button (`.fortuna-button--disabled`: text and border `var(--content-disabled)`; the login dialog also reads `--color-content-disabled` directly) | Dark: NDS `content-disabled` #64647D on #22222A dialogs, much fainter than legacy #BBBBBE. Same for FTN, CP and PSK. | Dark: `rgb(var(--color-content-tertiary))` (#B0B0C0) for disabled button text and border. Light unchanged. | Reported on the Casa forgotten-password dialog. Legacy Dark #BBBBBE; Light NDS #B0B0C0 is already slightly darker than legacy #C1C1C3. | Confirmed |

---

## Token build (`feg-design-tokens`)

| ID | Issue | Change | Evidence |
|---|---|---|---|
| T-1 | www.ifortuna.cz production serves an old `ftn.css` build. For example, FTN Light `content/active` is #0125FF there but #5507DA in the library, and `border-input` and `on-money` also differ. PSK production is current. | Rebuild and deploy `ftn.css` from the current library, so the mapper resolves to the agreed values. In the extension, "Current Figma token values" simulates this. | Confirmed |
| T-2 | `--color-surface-gradient` is emitted as `linear-gradient(0deg, $color.surface.primary 0%, …)`, an unresolved reference. | Resolve the references in the build. | Confirmed |
| T-3 | Components use `--color-*-mk-*-offer-*` names (from the feg-tokens repo) that are not Figma variables and are missing from the www build. The repo also points `mk-content-offer-card-badge` at live green. | Either emit these names as aliases of the `offer-badge` tokens, or make sure no component uses them. | Confirmed (token repo inventory) |
| T-4 | `--color-overlay-scrim` is emitted as the triplet `0 0 0`, so the alpha is lost. | Emit the alpha, or document that consumers must apply 0.65 (M-1). | Reproduced |

---

## SB Offer FE

These components hard-code colours, so no token change reaches them. The Round 3 overrides show the intended result.

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| O-1 | Odds button: `.theme-dark .odds-button2[data-v-90bf9642]` | `background: linear-gradient(#44444C, #3E3E46)` (hard-coded, Dark only) | `background: var(--color-odd-button-default)`; on hover, `var(--color-odd-button-hover)`. Keep the selected and disabled states. Check Light: its source was not confirmed. | Confirmed |
| O-2 | Odds and CTA button borders: `odds-button2`, the premade AKO card odd (`button.ako-card-odd`) and the player props outcome button (`div.outcome-button`), all with `.border-border-tertiary` | Dark outline #141419 around every button, including disabled ones | No visible resting border in Dark (`border-color: transparent`). Keep the hover border (`surface-selected-hover`), the raised/lowered odds borders and the selected state. Check other buttons on an action surface that use `border-border-tertiary`. | Confirmed |
| O-3 | Match card: `.theme-dark .fixture-card` | `background: linear-gradient(0deg, #2E2E38, #3B3B44)` (hard-coded) | `linear-gradient(0deg, rgb(var(--color-surface-secondary)) 0%, rgb(var(--color-surface-primary)) 100%)`, darker at the bottom as today. The gradient direction will be reviewed with the design system after the migration. | Confirmed |
| O-4 | Bars inside match cards ("Sázky jsou dočasně pozastavené", "Zobrazit další kurzy") | `surface-secondary`, which becomes near-black (#18181E) | In Dark, one step below the card: `rgb(var(--color-background-base))`. Apply together with O-3. | Reproduced (colour measured on production) |
| O-5 | Match row badges (`.market-badge-button`) | use the legacy offer badge variables (`--content-offer-card-badge`, `--border-offer-badge`); these are migrated only by the mapper (M-4) | Use the NDS tokens directly: `color/content/offer-badge`, `color/border/offer-badge`, `color/surface/offer-badge`, `color/content/on-offer-badge` | Confirmed |
| O-6 | Odds button hover border in Fortuna Light: `.odds-button2:not(--selected):not(--disabled):hover`, and the player props `.outcome-button` hover (`var(--border-brand_hover)`) | `border-color: var(--surface-selected-hover)` (player props: `--border-brand_hover`), fill tokens: yellow #F1CF00 on a white card in FTN Light (about 1.4:1) | `rgb(var(--color-content-active))`, the secondary brand violet #5507DA in Light. Dark stays yellow (`content-active` is yellow in Dark, so the token works for both themes). | Confirmed (production CSS) |
| O-7 | Carousel arrow buttons, previous and next: `.scroll-snap-arrows__btn` (`bg-surface-action-regular`, icon `text-content-primary`), and the homepage hero banner arrows `.hero-banner-navigation__btn` (`f-bg-surface-action-regular`, icon `f-text-content-primary`; `homepage-carousel` MFE, possibly another team). **Design change, not caused by the migration.** | The button is almost the same colour as the cards behind it, so the arrow is hard to see (already the case in production today) | Inverted button: background `rgb(var(--color-content-primary))`, icon `rgb(var(--color-content-primary-inverted))`. Dark: white button, black arrow. Light: black button, white arrow. All brands. | Confirmed |

---

## SB Betting Frontoffice

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| B-1 | Active betslip tab icon: `[data-betslip-container-root] :is(.text-surface-brand)`, for example the casino tab icon `<use href="#ic_vegas_line">` | `color: var(--surface-brand)`. A fill token used as an icon colour gives yellow on white in Light (about 1.15:1). | `text-content-active`, i.e. `rgb(var(--color-content-active))`: violet #5507DA in Light, yellow in Dark | Confirmed |
| B-2 | Betslip tab count badge (the number on the active colour) | text uses `on-active`, which is black in FTN Light | Text on a `content-active` background: `rgb(var(--color-content-primary-inverted))` (M-7 covers this until the component changes) | Reproduced |
| B-3 | Betslip history detail modal (`betslip-history-detail` MFE, owner to confirm): the line under each leg in the left panel (`border-b border-gm-border-base`) | In Dark the line is #141419 on the `surface/secondary` #18181E panel, so the legs merge with the empty panel | In Dark, use `rgb(var(--color-border-primary))` (#0E0E11) for this line. Keep the background. | Confirmed |

---

## Ticket Arena FE

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| A-1 | Ticket arena cards (`/inspirace/tikety`): `.arena-record` header and `.arena-record-body`, both `bg-background-base` | In Dark the cards are #0E0E11, the same as the page, so the list reads as one dark block with only a #141419 border. Legacy `background-base` #17171B was one step lighter than the page. | Use a surface token for the card: `rgb(var(--color-surface-secondary))` #18181E in Dark. Check Light. | Confirmed |

---

## Community (`chat-forum` MFE)

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| C-1 | Thread connector lines between avatars, all pieces: straight lines (`.chat-thread__guide::before/::after`, `.chat-thread--with-children.chat-thread--forum::after`, `.bg-gm-border-base`), the curved corner (`.chat-thread-arc` SVG with `.text-gm-border-base`), and the chat input top border | All use `var(--gm-border-base)`. In Dark NDS this is #141419, near-black, so the lines disappear into the dark chat background (legacy #3B3B44 was a lighter line) | `var(--color-border-alpha-20)` for all of them, in both themes, so the shape stays connected: white 20% in Dark, black 20% in Light. In Light, NDS `gm-border-base` is #8888A0, much darker than legacy #D0D0D2. | Confirmed (production CSS and diagnostic) | Thread connector lines between avatars: `.chat-thread__guide::before/::after` and `.chat-thread.chat-thread--with-children.chat-thread--forum::after` | `background: var(--gm-border-base)`. In Dark NDS this is #141419, near-black, so the lines disappear into the dark chat background (legacy #3B3B44 was a lighter line) | In Dark, `var(--color-border-alpha-20)` (white 20%). Light can keep `gm-border-base`. | Confirmed (production CSS) |

---

## User profile (`user-profile` MFE)

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| U-1 | Profile frame and statistics cards (`/uzivatelsky-profil/<user>/statistics`): `border-border-secondary` on `bg-surface-homepage-hero-container` | In Dark the border is NDS `border-secondary` #141419 on #121212, so it is invisible (legacy #2E2E38 was visible) | In Dark, `var(--color-border-alpha-10)` (white 10%) for these borders. Light can keep `border-secondary`. Note: `surface-homepage-hero-container` is not mapped by the mapper (legacy value #121212, see M-6). | Confirmed |
| U-2 | Statistics charts (ticket distribution donut and legend): `USER_STATISTICS_DISTRIBUTION_SEGMENT_COLORS = ["var(--surface-brand)", "var(--surface-brand--hover)", "var(--surface-panel)", …]` | The second series uses the brand **hover** colour, which in NDS is almost identical to the brand colour (FTN and CP, both themes), so the two series cannot be told apart. All brands. | Do not use state tokens (hover) as chart colours. For the second series use the brand colour at 35%: `rgb(var(--color-surface-brand) / 0.35)`. Works for FTN, CP and PSK in both themes. Longer term, define a chart palette. | Confirmed |

---

## Swipe & Bet (`swipe-and-bet` MFE)

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| S-1 | Betslip card on `/swipe-and-bet/betslip-offer`: `.betslip` (`bg-surface-secondary`) and the legs inside it | In Dark the card is #18181E and all its dividers are darker (legs `gm-border-base` #141419, betbuilder `border-primary` #0E0E11, footer `border-secondary` #141419), so the dividers are invisible | In Dark, the card and its legs use `rgb(var(--color-surface-panel))` (#292933). Keep the dark dividers. | Confirmed |

---

## MatchMaster (`match-master` MFE)

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| Q-1 | Quiz cards (for example `/bonus/listopadovy-matchmaster`): (a) progress track `.linear-progress-indicator` (`var(--background-progress-bar)`); (b) disabled quiz button in `RedirectToQuizButton` (`!bg-content-disabled !text-content-on-selected`) | (a) Dark track #22222A (legacy #68686E), invisible on the dark card gradient. (b) A text token is used as the button background (Dark #64647D, legacy #BBBBBE); the text `content-on-selected` is black for FTN but white for CP and PSK | (a) Dark: track `var(--color-border-alpha-20)`. (b) Both themes, all brands: background `rgb(var(--color-content-tertiary))`, text `rgb(var(--color-content-primary-inverted))`. | Confirmed |

---

## Login dialog (`login-dialog-2` MFE)

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| L-1 | Locked-account screen (`TwoFactorAuthenticationLock`): icon `ic_lock-x_line` with `text-color-secondary-text` (`var(--color-secondary-text)`), and any other element in the dialog using that class | The legacy variable is not mapped. Production Mooncake declares it **empty** in Casa and PSK Dark, so the icon falls back to black on the dark dialog. Fortuna uses #ABABAD. **Legacy bug, not caused by the migration.** | Use the NDS token `rgb(var(--color-content-secondary))` as in Figma (Dark #DFDFE6, Light #47475C), all brands. Jira PA-16923. | Confirmed (production CSS) |
| L-2 | SMS resend line on the 2FA and phone verification screens ("SMS stále nedorazila? Odeslat znovu", "SMS-ul nu a ajuns?…", "SMS poruka nije stigla? Pošalji ponovno") | On the test environment the **whole line** uses the brand fill colour (FTN Light yellow on white, CP Dark red, PSK Dark blue #1752BF, about 2.3:1), the `--color-primary` pattern (see M-13) | Keep the production design: the line `rgb(var(--color-content-secondary))`, the link `.resend-link` `rgb(var(--color-content-active))`. Do not use `--color-primary` / `surface-brand` for text. All brands, both themes. | Reported (test environment, 3 brands). Jira PA-16921, PA-16922. |
| L-3 | Links inside login dialog error messages: `.login-dialog-wrapper .error-box a` (`color: var(--favorite)`) | `meaning/favorite` is #FFDB01 on every brand and theme, so these links are Fortuna yellow on CASA and PSK, and yellow on white in Light | `rgb(var(--color-content-active))`, like the other dialog links (live chat, chat support). No hard-coded or borrowed colour. Jira PA-16922. | Confirmed (production CSS) |
| L-4 | Locked-account text (`TwoFactorAuthenticationLock`, key `common.core.login.twofactorauth.account_locked_reason`) | The text keeps the placeholder `{0}` ("…blocat pentru {0} minut…"): the component calls `$t(key)` without arguments | Pass the number of minutes to the translation, on all brands. Not a colour fix. Jira PA-16923. | Confirmed (production code) |
| L-5 | 2FA resend, error code 105 ("SMS already sent, try again in 20 sec.") | The code shows the info card (TIP) and also sets `smsInvalid`, which shows the same message as a red error box under the input | For 105 show only the info message style (do not set `smsInvalid`), as in Figma "Info message: resend not ready", all brands and themes. Not a colour fix. Jira PA-16923. | Likely cause (production code) |
| L-6 | Reset password, "Send link via" row (`forgot-password-init__channel-row`): label, selected value ("e-mail") and dropdown arrow | The Figma frame uses fixed colours: label #D0D0D2, value and arrow #FFFFFF. In Light these are 1.54:1 and 1.00:1 (invisible). Production code already uses tokens: label `content/secondary`, value `content/primary`, arrow `content/secondary`. | **Figma:** bind the label and arrow to `color/content/secondary` and the value to `color/content/primary` (Dark looks the same; Light becomes #47475C at 9.04:1 and #000000 at 21:1). **Code:** keep the token implementation; do not copy the fixed values from the old frame. Check the test build. Neutral tokens, so all brands look the same. The dialog follows the site theme, so it must work in Light. Jira PA-16924. | Confirmed (production CSS and Figma values) |

---

## Icon assets (`cic-icons`, icon API)

These are image files served by the icon API (`https://api.<brand domain>/offer/icon/api/v1_0/icons/cic-icons/<id>-<dark|light>`). They are fixed in the Figma source and re-exported, not in CSS.

| ID | Where | Today | Change to | Evidence |
|---|---|---|---|---|
| I-1 | "E-mail sent" illustration `cic_mail_sent` (Forgotten password), CASA and PSK, dark and light | The four text lines on the letter are `fill="white"` on the white letter, so they are invisible (Fortuna has `fill="black"`) | Re-export the CASA and PSK files with the text lines as on Fortuna. The extension previews this with patched copies. Jira PA-16924. | Confirmed (asset files) |
| I-2 | "Password changed" shield illustration, PSK | Reported to use a different navy than PSK primary blue | Use the PSK brand colour (`surface/brand` #1752BF) in the asset. The asset ID is not known yet: run the diagnostic on the illustration to get it. Jira PA-16924. | Reported, to verify |

---

## For information: handled by the design system

These are not development tasks:

- The FTN Light filled offer badge (white on `palette/lime/30`) is previewed in Round 3 ahead of the library update.
- Light surface levels (panel and action are the same white), the dark divider and grey ladder, and the `surface-gradient` direction are library topics. They will be discussed after the migration.

## How to verify a fix

1. Open the page in **Off** mode with your code change deployed to test, and compare it with **Round 3** on production. They should match.
2. Run the diagnostic on the element. After the fix, `backgroundSource.usesToken` should be `true`, and the rule should show the NDS token.
3. Check Light and Dark, and preview another brand where the component exists.
