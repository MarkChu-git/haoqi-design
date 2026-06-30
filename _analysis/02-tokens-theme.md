# Module 02 — Design Tokens, Theme, Fonts

Source: `_capture/_next/static/chunks/635eb04122aa774f.css` (compiled Tailwind v4) + JS FontFace loader.

## Fonts (registered family names → files)
| Tailwind var | family name | file | notes |
|---|---|---|---|
| `--font-sans` | `"tiktok"` | `/fonts/TikTokSans.ttf` | variable: wght + wdth. Site uses `wght 700, wdth 120` for headings/logo |
| `--font-mono` | `"mono"` | `/fonts/GeistMono[wght].ttf` | variable wght; JS `new FontFace("mono", url, {display:"block"})` |
| `--font-mono-2` | `"tronica-mono"` | `/fonts/DepartureMono-Regular.otf` | static |

Loaded at runtime via `FontFace` API from `${origin}/fonts/...`. We replicate with CSS `@font-face`
(SSR-friendly) using the same family names so all `font-sans/mono/mono-2` utilities resolve.
`--default-font-family: var(--font-sans)`, `--default-mono-font-family: var(--font-mono)`.

## Color palette — LIGHT (`:root`, `color-scheme:light`)
```
--label: 0,0,0            (text base, black)
--label-d: 54,54,48       (#363630 — secondary text base)
--background-deep: 251,250,244   (#FBFAF4 cream — page bg)
--background-elevated: #efede7
--label-1: rgba(0,0,0,1)              → --color-l1  (primary text)
--label-2: rgba(54,54,48,.6)         → --color-l2
--label-3: rgba(54,54,48,.32)        → --color-l3
--label-4: rgba(54,54,48,.18)
--line:    rgba(54,54,48,.1)         → --color-line
--background-1: rgb(251,250,244)     → --color-b1 (page bg)
--background-elevated: #efede7        → --color-be
--selection-bg: #c0fe04 (lime)        → --color-selection ; ::selection {bg lime; color #000}
```
MDX code colors (light): comment rgba(label-d,.45), string #00784a, number #8a6a00,
keyword #5e53e3, function #0077bc, tag #c0434c, operator rgba(label-d,.75).

## Color palette — DARK (`.dark`, `color-scheme:dark`)
```
--label: 255,255,255
--label-d: 230,232,232    (#E6E8E8)
--background-deep: 15,17,17   (#0F1111)
--background-elevated: #191b1b
--label-1: rgba(255,255,255,1)
--label-2: rgba(230,232,232,.6)
--label-3: rgba(230,232,232,.32)
--label-4: rgba(230,232,232,.16)
--line:    rgba(230,232,232,.08)
--selection-bg: #c0fe04 (same lime)
```
MDX code colors (dark): comment rgba(label-d,.5), string #80daac, number #ebc669,
keyword #afb6ff, function #8dcbff, tag #ffa3a3, operator rgba(label-d,.85).

## Theme mechanism
- **Class-based**: `.dark` on `<html>` (light = default `:root`). `color-scheme` set per theme.
- Modes: `light` / `dark` / `system`. Logic in chunk `1ed7a178f7acd3df.js`. "system" → resolves
  `prefers-color-scheme` and toggles `.dark`. Default UI state = "system".
- Persist to localStorage (next-themes-like). Static HTML ships `<html lang="en">` (no class) → theme
  applied client-side; need an inline pre-hydration script to avoid flash (FOUC).

## Type scale (Tailwind defaults, confirmed present)
xs .75 / sm .875 / base 1 / lg 1.125 / xl 1.25 / 2xl 1.5 / 3xl 1.875 / 5xl 3 (rem).
weights: medium 500, semibold 600, bold 700. spacing unit .25rem.
radius md .375rem, xl .75rem. leading tight 1.25 / snug 1.375 / relaxed 1.625.
tracking tight -.025em / normal 0 / wide .025em.

## Custom easings
- `--ease-out: cubic-bezier(0,0,.2,1)`
- `--cubic-66 / --ease-66: cubic-bezier(.66,0,.01,1)`  (used for many UI transitions)
- default transition: .15s `cubic-bezier(.4,0,.2,1)`
- Observed inline: progress bar `cubic-bezier(0.22,1,0.36,1)` width 520ms; opacity 250ms `cubic-bezier(0.25,1,0.5,1)`.

## Build note
Reproduce as Tailwind v4 `@theme` (semantic color names l1/l2/l3/b1/be/line/selection map to
`--color-*`) + `:root` and `.dark` blocks for the dynamic palette. Keep var indirection
(`--color-l1: var(--label-1)` etc.) so utilities + raw `var(--label-3)` refs both work.
