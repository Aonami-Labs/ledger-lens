# Aonami — UI/UX Credentials & Design System

> The master design language for Aonami and its product family — **Crate**, **Convoy**, and anything that comes next. Use this as a single source of truth.

---

## 1 · Brand foundation

### Positioning

Aonami builds operational software for fleets, ops teams, and businesses that move things — physical or digital — across the kingdom and beyond. Products are utility-first, trust-first, never decorative.

| Product | One-line | Status |
|---|---|---|
| **Crate** | Data exchange + audit-grade backups. *"Your data, your control."* | Live |
| **Convoy** | Fleet control tower. *"Every vehicle. Every driver. Verified."* | Live |
| (future) | — | — |

### Brand promise (across all products)

1. **Trust over polish.** Show the source of truth, not the impression.
2. **Action over information.** Every screen leads to a clear next step.
3. **Native to the region.** SAR currency, Hijri calendar, Arabic plates, KSA cities — by default, not as a localization afterthought.
4. **Hardware-agnostic, software-honest.** Plug into what already works.

### Voice (one paragraph)

Confident, technical, direct. Speaks to operators and managers, not to consumers. Sentences are short. Headlines split into 2–4 lines for cadence (*"Every vehicle. Every driver. Verified."*). The wedge of every product is named explicitly — never buried in a benefit list. Never uses *"AI-powered,"* *"revolutionary,"* or *"seamless."* Says *"verified,"* *"reconciled,"* *"audit-grade,"* *"in-region."*

---

## 2 · Logo & mark

### The Aonami mark

A circular wave/spiral — black line art on transparent.
**File:** `Black Transparant_aonami_logo.png` (4000×4000, 8-bit RGBA)
**Conceptually:** *aonami* (青波) = blue wave — motion, flow, control.

### Clearspace & sizing

| Context | Minimum size | Clearspace |
|---|---|---|
| Favicon / app icon | 24px | 0 |
| Sidebar mark | 34px | 0.25 × mark |
| Login hero | 56px | 0.5 × mark |
| Marketing hero | 96px+ | 1 × mark |

### Lockup pattern (used on every product)

```
[Mark]  Product
        by ⊛ Aonami
```

- **Mark on the left**, product wordmark + subtext on the right
- The "⊛ Aonami" lockup includes the Aonami mark *inside* the subtext line on marketing surfaces (small inline mark, 12–14px); on product UI it's text-only (`BY AONAMI`) at 10px uppercase letterspaced.

### Do / Don't

| ✅ Do | ❌ Don't |
|---|---|
| Use mark in pure black (#111217) on light backgrounds | Apply gradients to the mark |
| Use mark in pure white (#FFFFFF) on dark backgrounds | Rotate, skew, or recolor with brand blue |
| Pair with Khand (display) for product wordmarks | Use the mark without product wordmark in product UI |
| Keep clearspace clean | Place inside busy hero images |

---

## 3 · Color system

The Aonami palette is intentionally narrow. Brand blue carries one job: **state of being live, verified, or important.**

### Brand palette

| Token | Hex | RGB | Role |
|---|---|---|---|
| `--blue` | `#0E32E8` | 14 50 232 | Brand accent · live · CTAs · links · active states |
| `--indigo` | `#043EDB` | 4 62 219 | Hover state for `--blue` |
| `--light-blue` | `#8FA7FF` | 143 167 255 | Avatar gradients, illustrative accents |
| `--lavender` | `#8A9BEF` | 138 155 239 | Secondary illustrative |
| `--glow-soft` | `rgba(14,50,232,0.18)` | — | Card-hover shadow tint |
| `--glow-faint` | `rgba(14,50,232,0.08)` | — | Active nav background, subtle chip bg |

### Neutrals

| Token | Hex | Role |
|---|---|---|
| `--white` | `#FFFFFF` | Surfaces |
| `--cloud` | `#F4F4F6` | Section backgrounds, alt rows, app shell |
| `--pill` | `#E8E8EA` | Neutral chip background |
| `--line` | `#C9CBD2` | Card borders, dividers, table rows |
| `--muted` | `#6B7280` | Secondary text |
| `--soft-black` | `#111217` | Primary buttons, dark surfaces, sidebar logo |
| `--ink` | `#090A0F` | Primary text |

### Status (semantic)

| Token | Hex | Background | Role |
|---|---|---|---|
| `--success` | `#16A34A` | `--success-bg #E7F6EC` | Clean, active, verified |
| `--warning` | `#B45309` | `--warning-bg #FEF3C7` | Due, watch, overspeed (medium) |
| `--error` | `#DC2626` | `--error-bg #FCEAEA` | Discrepancy, overdue, critical |

### Usage rules

1. **One blue per screen.** Brand blue is reserved for *the live moment*: the active nav item, the CTA, an active filter, the "LIVE" chip. Don't use it for body text accents or decorative lines.
2. **Soft-black is the primary CTA**, not blue. Blue is the *brand* color; soft-black is the *action* color. Blue is for secondary/alternate actions ("Dispatch V-3982"-style branded steps).
3. **Status colors only appear on status things.** Don't use error red for a delete button (use `.btn-danger` with white bg + red text + bordered).
4. **`--cloud` is the workspace.** App backgrounds, alt-row hover, secondary surface. Never use pure white outside of cards.
5. **Avoid pure black.** Use `--ink #090A0F` (text) or `--soft-black #111217` (surface). The 1-point shift adds warmth.

### Contrast (WCAG)

| Pair | Ratio | AA Pass |
|---|---|---|
| `--ink` on `--white` | 17.7:1 | ✅ AAA |
| `--muted` on `--white` | 5.4:1 | ✅ AA |
| `--blue` on `--white` | 7.6:1 | ✅ AAA |
| `--white` on `--blue` | 7.6:1 | ✅ AAA |
| `--white` on `--soft-black` | 17.6:1 | ✅ AAA |

---

## 4 · Typography

Aonami uses a **three-face system**. Each face has one job. Don't substitute.

### The three faces

| Face | Role | Why |
|---|---|---|
| **Khand** | Display, page titles, KPI numbers, brand wordmarks | Industrial-tall numerals carry numeric data with authority. Compressed-but-not-thin reads as serious operational tooling. |
| **Manrope** | Body, UI labels, buttons, paragraph copy | Geometric humanist sans — modern, readable at 13–18px, neutral enough not to compete with Khand. |
| **JetBrains Mono** | Data values, timestamps, IDs, coordinates, plate numbers, currency | Tabular numerals + tech credibility. Anywhere a number could be misread, lock it in mono. |

```html
<link href="https://fonts.googleapis.com/css2?family=Khand:wght@500;600;700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
```

### Type scale

| Token | Family | Size | Line-height | Letter-spacing | Use |
|---|---|---|---|---|---|
| `.h-hero` | Khand 600 | `clamp(40, 5.4vw, 80)` | 1.02 | -0.01em | Marketing hero |
| `.h-page` | Khand 600 | 28px (mobile: 24) | 1.1 | -0.01em | Page titles in product |
| `.h-section` | Khand 600 | `clamp(40, 5vw, 64)` | 1.04 | -0.01em | Marketing section heads |
| `.h-card` | Khand 600 | 18px | 1.2 | 0 | Card titles (UPPERCASE) |
| `.h-mini` | Khand 600 | `clamp(28, 3.4vw, 40)` | 1.06 | -0.005em | Small marketing heads |
| `.kpi .num` | Khand 600 | 56px (mobile: 40) | 1 | -0.02em | Big KPI numbers |
| body | Manrope 400 | 14px | 1.45 | 0 | Default body |
| `.sub` | Manrope 400 | 18px | 1.55 | 0 | Marketing subtitle |
| `.eyebrow` | Manrope 600 | 11px | 1 | 0.12em **UPPERCASE** | Section eyebrows in **blue** |
| `.eyebrow-muted` | Manrope 600 | 11px | 1 | 0.12em **UPPERCASE** | Same, in `--muted` |
| `.mono` | JetBrains Mono 400/500/600 | inherits | 1.45 | 0 | All numeric/code/ID content |

### Type rules

1. **No system font fallbacks for display.** If Khand fails to load, fall back to Manrope (geometric closeness > generic sans).
2. **Tabular numerals always on for data.** Apply `font-variant-numeric: tabular-nums` to `.mono` and any KPI number container.
3. **Eyebrow above title.** Every section/card starts with a 11px uppercase eyebrow, then the Khand title.
4. **No italics anywhere.** Aonami doesn't speak in italics.
5. **One Khand size per surface.** Don't stack `h-page` next to `h-section` on the same card.

---

## 5 · Layout & spacing

### Grid

- **Base unit:** 4px
- **Spacing scale:** `gap-2 (8) · gap-3 (12) · gap-4 (16) · gap-6 (24)` — use these tokens, not arbitrary values.
- **Container max-width:** 1240px on marketing, 1440px on product (content stretches inside app shell).
- **Section padding:** 120px desktop / 80px mobile for marketing; 28px desktop / 18px mobile for product content.

### Border radii

| Token | Radius | Use |
|---|---|---|
| (small) | 4px | Tight chips inside dense rows |
| (controls) | 10–14px | Pills inside cards, small CTAs |
| `--card` | 18px | All cards |
| `--modal` | 22px | Modals |
| (pill) | 999px | Buttons, chips, search input, status dots, nav-counts |

### Card pattern

```css
.card {
  background: var(--white);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 24px;
}
.card-hover:hover {
  border-color: var(--blue);
  box-shadow: 0 10px 30px -12px var(--glow-soft);
  transform: translateY(-1px);
}
.card-flat { padding: 0; overflow: hidden; }  /* for tables/headers with inline padding */
```

### App shell grid (product UI)

```
240px         1fr
┌──────────┬──────────────────────────────┐
│          │ Topbar (64px sticky)         │
│ Sidebar  ├──────────────────────────────┤
│ (sticky) │ Content                      │
│          │ padding: 28px 32px 64px      │
└──────────┴──────────────────────────────┘
```

On mobile (≤ 1024px): sidebar becomes a 280px slide-out drawer with `transform: translateX(-100%)` when closed. Backdrop is `rgba(9,10,15,0.45)` with `backdrop-filter: blur(2px)`.

---

## 6 · Components

### Buttons

| Class | Background | Text | Border | Use |
|---|---|---|---|---|
| `.btn-primary` | `--soft-black` | white | none | Primary CTA |
| `.btn-blue` | `--blue` | white | none | Branded primary (dispatch, sign-in) |
| `.btn-outline` | white | `--ink` | `--line` | Secondary |
| `.btn-ghost` | transparent | `--ink` | none | Tertiary, nav, icon wrappers |
| `.btn-danger` | white | `--error` | `--line` → `--error` on hover | Destructive |
| `.btn-white` | white | `--ink` | none | Inverse, on dark surfaces |

```css
.btn {
  display: inline-flex; align-items: center; gap: 8px;
  border-radius: 999px;
  padding: 10px 18px;
  font: 600 13px/1 Manrope, sans-serif;
  letter-spacing: 0.01em;
  border: 1px solid transparent;
  transition: all .15s ease;
  white-space: nowrap;
}
.btn-sm { padding: 7px 13px; font-size: 12px; }
.btn-icon { width: 36px; height: 36px; padding: 0; justify-content: center; }
```

Every button has a trailing arrow icon when it implies forward motion: `Sign in →`, `Open detail →`, `Acknowledge & resync →`.

### Chips

```css
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  height: 22px; padding: 0 10px;
  border-radius: 999px;
  font: 600 11px/1 Manrope;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
```

| Variant | bg | text | When |
|---|---|---|---|
| `.chip-blue` | `--glow-faint` | `--blue` | LIVE, NEW, brand emphasis |
| `.chip-blue-live` | same + pulse dot | `--blue` | Real-time indicator |
| `.chip-success` | `--success-bg` | `--success` | Clean, On track, Active |
| `.chip-warning` | `--warning-bg` | `--warning` | Due soon, Watch |
| `.chip-error` | `--error-bg` | `--error` | Flagged, Discrepancy |
| `.chip-grey` | `--pill` | `--ink` | Neutral metadata |
| `.chip-outline` | white | `--ink` | Inline status with border |
| `.chip-dark` | `rgba(255,255,255,0.08)` | white | On dark surfaces |

### Filter pill (chip-btn)

```css
.chip-btn {
  height: 32px; padding: 0 14px;
  border-radius: 999px;
  font: 600 12.5px Manrope;
  background: white; border: 1px solid var(--line); color: var(--ink);
}
.chip-btn.active { background: var(--soft-black); color: white; border-color: var(--soft-black); }
.chip-btn .cnt { font: 500 11px JetBrains Mono; color: var(--muted); margin-left: 6px; }
.chip-btn.active .cnt { color: rgba(255,255,255,.7); }
```

### KPI card

```
┌─────────────────────────────────┐
│ ACTIVE VEHICLES         [LIVE]  │ ← .label (11px UPPERCASE) + chip
│                                 │
│ 42 /50                          │ ← .num (Khand 56px) + small (24px muted)
│                                 │
│ ↑ +4 vs. yesterday              │ ← .trend (12px) + colored arrow icon
└─────────────────────────────────┘
```

### Status dot

```css
.dot { width: 8px; height: 8px; border-radius: 999px; }
.dot-blue   { background: var(--blue);    box-shadow: 0 0 0 3px var(--glow-faint); }
.dot-red    { background: var(--error);   box-shadow: 0 0 0 3px var(--error-bg); }
.dot-green  { background: var(--success); box-shadow: 0 0 0 3px var(--success-bg); }
.dot-grey   { background: var(--muted);   box-shadow: 0 0 0 3px var(--pill); }
```

### Live indicator (animated)

```css
.live-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--success); }
.live-dot-pulse { animation: live-pulse 1.8s cubic-bezier(.4,0,.2,1) infinite; }
@keyframes live-pulse {
  0%   { box-shadow: 0 0 0 0 rgba(22,163,74,.55); }
  70%  { box-shadow: 0 0 0 7px rgba(22,163,74,0); }
  100% { box-shadow: 0 0 0 0 rgba(22,163,74,0); }
}
```

### Inputs

| Class | Style |
|---|---|
| `.search` (topbar) | 38px height, `--cloud` bg, transparent border, pill-shape, `38px` left padding for icon |
| `.pill-input` (forms) | 36px height, white bg, `--line` border, pill-shape — focus border → `--blue` |
| `.login-input` (login) | 48px height, `--cloud` bg, transparent border → `--blue` on focus, 18px left padding for icon |

### Tables

```css
table.tbl { width: 100%; border-collapse: collapse; }
.tbl thead th {
  font: 600 11px Manrope; text-transform: uppercase; letter-spacing: 0.1em;
  color: var(--muted); text-align: left;
  padding: 10px 14px; border-bottom: 1px solid var(--line);
}
.tbl tbody td { padding: 14px; border-bottom: 1px solid var(--line); font-size: 13.5px; vertical-align: middle; }
.tbl tbody tr:last-child td { border-bottom: none; }
.tbl tbody tr:hover { background: var(--cloud); }
.tbl .num-col { font-family: JetBrains Mono; }
.tbl .right { text-align: right; }
```

Row-as-link pattern: any row with `onClick` should get `.list-row` (cursor: pointer + hover bg) and `<ChevronRight />` in the rightmost cell.

### Tabs

Two variants:

| `.tabs / .tab` (underline) | `.pill-tab` (chip) |
|---|---|
| Detail-page tabs (Overview · Diagnostics · …) | Filter / segmented controls |
| Active: blue 2px underline, ink text, bold | Active: soft-black bg, white text, pill |

### Modal

```css
.modal-back {
  position: fixed; inset: 0;
  background: rgba(9,10,15,0.5);
  backdrop-filter: blur(2px);
  z-index: 100;
  display: grid; place-items: center;
  padding: 40px;
}
.modal { background: white; border-radius: 22px; width: 720px; max-height: 90vh; overflow: auto; }
```

Modal structure: `padded header (eyebrow + h-page + close X)` → `body grid` → `padded footer (ghost actions left, primary right)`.

### Toast

```css
.toast {
  display: flex; align-items: center; gap: 12px;
  background: var(--soft-black); color: white;
  padding: 12px 14px; border-radius: 14px;
  box-shadow: 0 24px 60px -28px rgba(9,10,15,.6);
  min-width: 320px; max-width: 460px;
  animation: toast-in .28s cubic-bezier(.2,.8,.2,1);
}
.toast-icon-success { background: rgba(34,197,94,.22); color: #4ade80; }
.toast-icon-warn    { background: rgba(245,158,11,.22); color: #fbbf24; }
.toast-icon-error   { background: rgba(220,38,38,.22); color: #fca5a5; }
.toast-icon-info    { background: rgba(143,167,255,.22); color: var(--light-blue); }
```

Stacks bottom-right. 5.2s auto-dismiss. Supports inline action button (e.g., *"Undo"*, *"Open trip"*).

### License plate (KSA pattern)

A first-class component — Aonami's regional credibility lives here.

```
┌────┬──────────┐
│KSA │ ج ب ١    │  ← Arabic numerals (top)
│ ↕  ├──────────┤
│vert│ 4291     │  ← Latin numerals (bottom)
└────┴──────────┘
```

```html
<span class="plate">
  <span class="plate-ksa">KSA</span>
  <span class="plate-body">
    <span class="plate-arabic">ج ب ١</span>
    <span class="plate-latin">4291</span>
  </span>
</span>
```

Sizes: `md` (default, 14px latin) and `lg` (18px latin, used on detail headers).

### Map components

Stylized map (no real tiles needed for prototypes):

| Element | Style |
|---|---|
| `.map` | `#EDEEF2` bg + light grid via repeating gradients, 14px radius |
| `.map-road` | `#C9CBD2` rounded rectangle, position absolute |
| `.map-pin` | 28px blue circle, white border (3px), white mono number, drop shadow |
| `.map-pin.flag` | red bg, animated pulse shadow |
| `.map-pin.idle` | muted-grey bg |
| `.map-geofence` | 2px dashed blue circle, 55% opacity |
| `.map-label` | white pill with `--line` border, 11px mono, above the pin |

Map pin idle animation:
```css
@keyframes pin-bob { 0%, 100% { transform: translate(-50%, -50%); } 50% { transform: translate(-50%, -54%); } }
.map-pin { animation: pin-bob 4s ease-in-out infinite; }
```

---

## 7 · Iconography

### Rules

1. **Inline SVG only.** No icon-font, no PNG icons, no emoji ever.
2. **Stroke 1.6–1.8.** Hairlines look brittle; bold strokes look juvenile.
3. **`stroke-linecap: round; stroke-linejoin: round;`** Always.
4. **`stroke="currentColor"` and `fill="none"`.** Icons take their color from the parent.
5. **viewBox `0 0 24 24`.** Consistent grid.
6. **Sizes by use:** 12 (inline trend), 13 (small button), 14 (button), 16 (input/inline label), 18 (nav, topbar), 22 (hero alert).

### Aonami icon library (current set)

`Dashboard · Map · Truck · User · Users · Route · Rfq · Wrench · Chart · Settings · Search · Bell · BellOff · Help · ChevronRight/Down/Left · ArrowUp/Down/Right · Plus · Filter · Download · More · Check · X · Flag · AlertTriangle · AlertCircle · Clock · Fuel · Battery · Snow · Power · Pin · Speed · Inbox · Calendar · Eye · Refresh · Layers · Grid · List · Doc · Phone · Mail · Verified · Lock · Plug · Shield · Building · Globe · Activity · Menu · LogOut`

When adding new icons, match the existing weight + corner-style; prefer two simple shapes over one ornate one.

---

## 8 · Motion & micro-interactions

| Motion | Duration | Easing | Use |
|---|---|---|---|
| Hover (color/bg) | 150ms | ease | Buttons, rows, chips |
| Card hover lift | 250ms | ease | Translate `-1px` + add shadow |
| Tab fade | 220ms | ease | When switching detail-page tabs |
| Toast slide-in | 280ms | `cubic-bezier(.2,.8,.2,1)` | Bottom-right entry |
| Drawer slide | 240ms | `cubic-bezier(.2,.8,.2,1)` | Mobile sidebar |
| Live pulse | 1800ms | `cubic-bezier(.4,0,.2,1)` infinite | Live indicators |
| Pin bob | 4000ms | ease-in-out infinite | Map pins (subtle 4px) |
| Pin flag pulse | 2400ms | ease-in-out infinite | Flagged map pins |
| Map refresh countdown | 30s | — | Visible timer in fleet view |

### Reduced motion

Respect `prefers-reduced-motion`. Disable pulse, bob, slide-in. Keep static color/state changes.

```css
@media (prefers-reduced-motion: reduce) {
  .live-dot-pulse, .map-pin { animation: none; }
  .toast { animation: none; }
}
```

---

## 9 · Imagery & illustration

| ✅ Use | ❌ Don't use |
|---|---|
| UI components-as-imagery (stylized map, plate badge, KPI mock) | Stock photography |
| Authentic, in-the-moment photography if any (driver, fleet) | Studio-staged shots |
| Real product screens framed in a laptop/phone mockup | Vector illustrations of people |
| Abstract gradient washes in brand blue | Cartoon icons |
| The Aonami wave mark as a hero element | The wave mark recolored |

Marketing pages use **mockup-driven** hero compositions (laptop + phone showing real UI), not illustrations.

---

## 10 · Voice & tone (writing patterns)

### Hierarchy of voice

| Surface | Voice | Example |
|---|---|---|
| Marketing hero | Bold claim, 3-line cadence | *"Every vehicle. Every driver. Verified."* |
| Section eyebrow | Declarative, uppercase | `FLEET CONTROL TOWER` / `THE DIFFERENTIATOR` |
| Product page title | Direct, action-oriented | *"Sign in to your fleet."* / *"50 vehicles · 8 require attention"* |
| Card title (h-card) | Telegraphic, often UPPERCASE for KPI labels | *"DRIVER REPORT VS. HARDWARE TRUTH"* |
| Body / sub | Calm, instructive | *"Use your Aonami workspace email. Your session is encrypted, audit-logged, and stays within the kingdom."* |
| Microcopy / hint | Plain English, no jargon | *"Trigger when self-report drifts from telemetry by ≥ 5 minutes"* |
| Toast | Outcome-first, no preamble | *"RFQ-2014 dispatched to V-3982 · Faisal Al-Harbi accepted"* |
| Empty state | Encouraging, action-pointing | *"Driver log matches hardware truth — no action required."* |

### Word list

**Use:** *verified · reconcile · audit · in-region · live · flagged · clean · acknowledge · resync · dispatch · cross-check · self-report · hardware truth · operator · the kingdom · NCA · ZATCA · SAR · Hijri*

**Avoid:** *AI-powered · revolutionary · seamless · cutting-edge · best-in-class · synergy · solution · unlock · empower · journey · platform-as-a-service*

### Phrases that are house style

- *"Trust nothing. Verify everything."* (operating principle, Convoy)
- *"Your data. Your control."* (Crate)
- *"Hardware-agnostic, software-honest."*
- *"Quote in minutes, not days."*
- *"Plug into what you already have."*
- *"In-region, in-language, on time."*

---

## 11 · Patterns (canonical screens)

### Login

Two-column 50/50 desktop · stacked mobile.
- **Left (brand pane):** Aonami mark + product wordmark · `FLEET CONTROL TOWER` eyebrow · 3-line hero in Khand · paragraph sub · proof-stats row (number/label) · trust line at footer.
- **Right (form pane):** live clock chip (top-right) · `WORKSPACE SIGN-IN` eyebrow · `h-page` title · 2-line description · email + password fields (icon-led, 48px pill inputs) · primary "Sign in →" CTA · "or" divider · SSO outline button · ToS footer.

### Dashboard

KPI strip (4 cards) → primary content card (map or hero data) + secondary rail (today's important thing) → activity table.

### Detail screen (Vehicle, Driver, Trip)

Back link → header row (icon/avatar/plate + title + meta-chip-row + actions) → underline tab strip → tab content (1.4fr / 1fr / 1fr grid is the standard split).

### List screen (Vehicles, Drivers, Trips, Alerts)

Page eyebrow + title with count → filter chips + search input row → table with status dots + status chips + chevron-right action.

### Settings

240px side-nav (icon + label) + content card with section blocks (`.setting-section` separated by 1px lines). Each row: label + hint (`.muted`) on the left, control (input/toggle/chip) on the right.

### Empty state

Card with centered icon (32px in colored circle) + 24px Khand title + muted sub + outline CTA. Never a dead screen.

### Loading / pending

Inline `.live-dot` next to the changing value + auto-incrementing `Last sync X s ago` text — *not* a spinner over the whole screen.

---

## 12 · Regional defaults (KSA-first)

| Concern | Default |
|---|---|
| **Currency** | `SAR` always · `ر.س` in Arabic surfaces · format with thousands separators in Manrope (`SAR 8,400`) |
| **Distance** | km |
| **Time** | 24-hour (`14:38`), AST timezone shown explicitly in topbar live clock |
| **Date** | `25 May 2026` (Gregorian default) · Hijri toggle in Settings · short form `25 Aug` in tight rows |
| **Plate format** | Custom `<Plate>` component (KSA stripe + Arabic + Latin) — *never* render a plate as plain text |
| **City names** | Riyadh · Jeddah · Dammam · Yanbu · Jubail · Tabuk · NEOM · Hofuf · Ras Al-Khair · Hail |
| **Routes** | Always source → destination format ("Yanbu Refinery → Jubail Plant") |
| **Compliance refs** | ZATCA, NCA, Tawuniya, Aramco SSO surface in Settings/Security tabs as chips |
| **Language** | UI defaults to English · Arabic (RTL) fully supported — language toggle in Settings > Organization |

---

## 13 · Asset references

### Files on disk

| File | Location |
|---|---|
| Aonami logo (4000×4000 PNG, black on transparent) | `/Users/pratikkumar/Downloads/convoy-app/Black Transparant_aonami_logo.png` |
| Crate landing page (marketing) | `/Users/pratikkumar/Downloads/Crate Landing.html` |
| Convoy landing page (marketing, live at convoy.aonamitech.com) | `/Users/pratikkumar/Downloads/Convoy/Convoy by Aonami.html` |
| Convoy product UI (this prototype, live) | `/Users/pratikkumar/Downloads/convoy-app/` |
| This design system | `/Users/pratikkumar/Downloads/aonami-design-system.md` |

### Live URLs

| Surface | URL |
|---|---|
| Convoy marketing | https://convoy.aonamitech.com |
| Convoy product (prototype) | https://convoy-app-red.vercel.app |
| Aonami corporate | (TBD) |

### Code locations to mirror

To start a new Aonami product, copy from the Convoy prototype:

| Source file | What to inherit |
|---|---|
| `Convoy.html` (`:root` block) | Color tokens, font links, base CSS reset |
| `src/icons.jsx` | Icon library (`Icon` component + `I` namespace) |
| `src/shell.jsx` | `Plate`, `StatusChip`, `StatusDot`, `LiveSync` helpers |
| `src/app.jsx` | Router + toast stack + live-tick pattern |
| `src/screen-login.jsx` | Login pattern, brand pane composition |

---

## Quick-copy starter (CSS tokens)

```css
:root {
  /* Brand */
  --blue: #0E32E8;
  --indigo: #043EDB;
  --light-blue: #8FA7FF;
  --lavender: #8A9BEF;
  --glow-soft: rgba(14,50,232,0.18);
  --glow-faint: rgba(14,50,232,0.08);

  /* Neutrals */
  --white: #FFFFFF;
  --cloud: #F4F4F6;
  --pill: #E8E8EA;
  --line: #C9CBD2;
  --muted: #6B7280;
  --soft-black: #111217;
  --ink: #090A0F;

  /* Status */
  --success: #16A34A; --success-bg: #E7F6EC;
  --warning: #B45309; --warning-bg: #FEF3C7;
  --error:   #DC2626; --error-bg:   #FCEAEA;

  /* Type */
  --display: 'Khand', sans-serif;
  --body:    'Manrope', system-ui, sans-serif;
  --mono:    'JetBrains Mono', ui-monospace, monospace;
}
```

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Khand:wght@500;600;700&family=Manrope:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

---

## Changelog

- **v1.0 (25 May 2026)** — Initial Aonami design system documented from Crate + Convoy production code. Locks color tokens, type stack, component library, motion system, voice patterns, and KSA-first defaults.

— Maintained alongside `/Users/pratikkumar/Downloads/convoy-app/` and `/Users/pratikkumar/Downloads/Convoy/`.
