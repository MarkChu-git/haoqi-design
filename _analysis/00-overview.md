# haoqi.design — Reconstruction Overview (Source of Truth)

> Goal: restore the **source code** of https://haoqi.design/ from the deployed production build only.
> Deliverable: a clean, runnable Next.js project (`haoqi-design/`) that is **visually & behaviorally
> identical** to the live site. We reuse the owner's own production assets (fonts, images, audio,
> embedded GLSL) and forward-engineer clean React/Next source for everything else.

Last updated: 2026-06-29 (initial recon complete).

---

## 1. Identity & Meta
- **Title:** `HAOQI©2026`
- **Description:** `Digital Product Designer & Builder © 2026`
- **Author:** Haoqi Wen — "leading Design Engineering and AI exploration at [PROTECTED], engineering, and AI at scale. Outside work, I build design tools for team efficiency."
- **Hero copy:** "I bring craft & taste"
- **Lang:** `en`
- **Icons:** `/icon.svg` (svg), `/apple-icon.png` (512x512). favicon.ico / robots.txt / sitemap.xml / manifest.json all **404** (do not exist).
- **Host:** Vercel. **Framework:** Next.js App Router (RSC).

## 2. Exact Tech Stack
| Concern | Choice | Evidence |
|---|---|---|
| Framework | **Next.js 16.1.6** (App Router, **Turbopack**) | `next@16.1.6`; `turbopack-*.js` chunk; `vary: rsc,...` |
| React | **19.2.4** (react-dom@19.2.4) | version strings in bundle |
| CSS | **Tailwind CSS v4** (CSS-first `@theme`) | `@layer theme/base/components/utilities/properties`, `--color-l1/l2/l3`, `--spacing`, `--text-*` |
| 3D / canvas | **three.js + @react-three/fiber** (NO drei) | 180 three sigs, 66 r3f sigs, `<Canvas>` div+canvas markup; 257 GLSL refs; ~12 postprocessing (EffectComposer/Bloom) |
| Smooth scroll | **Lenis** | 60 sigs, `lenis.version` |
| UI animation | **motion / framer-motion** springs | spring sigs (stiffness/damping/restDelta ×23); framer sigs ×2 |
| State | **Zustand** | 6 sigs |
| Audio | **HTMLAudioElement + Web Audio API** (no tone/howler) | `i.volume=.35,i.src=...bgm.mp3`; AudioContext/GainNode ×6 |
| Content | **MDX** (project case studies, compiled) | CSS has `[data-mdx-figure]`, blockquote/code/pre styles |
| NOT present | Firebase, Supabase, WebXR, GSAP, drei, shiki, katex, i18n | greps = 0 (earlier "xr/firebase" event names were three/lib internals) |
| Unidentified | a lib reporting `version:"3.38.1", mode:"global"` | TODO identify (candidate: animation/util lib) |

## 3. Routes / Sitemap
**Home:** `/` — single-screen hero + full-screen WebGL canvas + chrome + Work/Contact overlays.

**Internal project case-study pages** (server-rendered MDX, `type:"post"`):
| Route | Name | Year | Flags |
|---|---|---|---|
| `/adrive` | aDrive 阿里云盘 | 2020-2022 | |
| `/reunimos` | Reunimos™ | 2024-2026 | codingProject (and a passcodeProtected variant in another list) |
| `/inspire_mono` | Inspire Mono | 2025 | codingProject |
| `/wasm_design_utils` | Wasm design utils | 2025 | codingProject |
| `/shore_icon` | Shore Icon | 2022 | |

**External links** (open in new tab, not routes):
- FoF: Design System → friends.figma.com (2021)
- FoF: See Hear Touch → friends.figma.com (2022)
- VectorSymbols → figma.com community plugin 1255914175202017737 (2023)
- DarkSide → figma.com community plugin 986289377230504703 (2021)

**404:** custom not-found, keeps `HAOQI©2026` title.

Project object shape (from bundle):
```
{ name, imageUrl, hoverImageUrl, href, year, type:"post",
  gridClass:"col-span-12 lg:col-span-8 lg:col-start-3", // tailwind grid placement per item
  passcodeProtected?:true, codingProject?:true }
```

## 4. Asset Inventory (captured in `_capture/`, all 200 OK)
- **Fonts** (`/fonts/`, loaded via JS `FontFace`):
  - `TikTokSans.ttf` (775 KB) → `--font-sans` (variable: wght + wdth axes; site uses `wght 700, wdth 120`)
  - `GeistMono[wght].ttf` (171 KB) → `--font-mono` (variable wght; registered as FontFace "mono", display:block)
  - `DepartureMono-Regular.otf` (84 KB) → `--font-mono-2`
- **Audio:** `/bgm.mp3` (935 KB), volume 0.35, looped background music (SOUND toggle).
- **Images:**
  - `/img/m3.png` (1 MB) — used somewhere (MDX/overlay).
  - `/sticker_img/s_01.png … s_12.png` (12 stickers) — likely draggable/physics stickers.
  - `/work/*.png` (21 files) — project thumbnails + hover variants:
    `ali01/02` (adrive), `reunimos01/02`, `inspire_mono_01/02`, `wasm01/02`,
    `si/si02` (shore_icon), `sd01/02`, `ds01/02`, `tt01/02`, `vs01/02`, `c4`, `s01/02`.
- **JS:** 14 chunks (~2.5 MB total). Biggest: `1098c2541054fc77.js` (925 KB, likely three+app), `1ed7a178f7acd3df.js` (496 KB), `7758f29a8aeb1c60.js` (409 KB).
- **CSS:** `635eb04122aa774f.css` (41 KB, compiled Tailwind v4).

## 5. Feature / Module Inventory (from rendered HTML)
1. **Boot/intro sequence** — entire UI starts `invisible`/`opacity:0`; a progress bar (`w-[140px]`, fills 0→100%) gates reveal. Per-word/letter reveal animation (each text wrapped in `<span style="opacity:0"><span>…</span></span>`).
2. **WebGL background** — `<canvas>` in `z-30 fixed inset-0` full-screen container, `pointer-events:auto`. R3F scene, custom shaders + bloom. **Centerpiece effect.**
3. **Header chrome** (`z-50 fixed`):
   - Logo `haoqi` `.design` (font-sans bold, `wght 700 wdth 120`, dotted hover border).
   - Nav buttons: **Work**, **Contact** (open overlays).
   - **THEME[A]** toggle (system/light/dark; `aria-label="Theme: system"`).
   - **SOUND[|]** toggle (play/pause bgm; animated bar glyph).
   - Live **clock** `GMT+8 CN HH:MM` (mobile: `--:--` then time).
   - Live **cursor coords** readout `0001 X 0001 Y` (bottom center).
4. **Hero content** (12-col grid): "Design & Engineering", "Thinking in systems. Designing with care.", intro paragraph with **passcode-protected** masked company name (`■■■■■■`, `aria-label="Protected — enter passcode to reveal"`), big headline "I bring craft & taste".
5. **Work overlay** — grid of project cards w/ hover image swap, per-item `gridClass`, external + internal links.
6. **Contact overlay** — contact links (building reunimos.cc etc.).
7. **Passcode feature** — masked text reveals on correct passcode (client-side or API).
8. **Stickers** — 12 sticker pngs, likely draggable/physics (matter.js? to verify) or hover decor.
9. **Project pages** — MDX case studies with figures, code blocks, blockquotes.

## 6. Theme System
- Custom luminance tokens `--color-l1` (foreground/strongest), `--color-l2`, `--color-l3` (bg/weakest), plus `--label-3` etc.
- Tailwind classes: `text-l1`, `bg-l1`, `bg-l3`, `decoration-(--label-3)`.
- Modes: light / dark / **system** (default shows "Theme: system"). Toggle cycles.
- Exact hex values → extract in tokens module (02).

## 7. Reconstruction Strategy
- **Reuse** owner's assets verbatim: fonts, audio, all images, and **embedded GLSL shader source** (extract strings from chunks — far more reliable than pixel re-derivation).
- **Forward-engineer** clean source: Next.js App Router structure, Tailwind v4 `@theme`, React components per module, R3F canvas, Lenis, Zustand stores, audio + theme + clock + cursor logic, MDX project pages.
- Work **module by module**, each producing a `_analysis/NN-*.md` doc with extracted truth + the source files.
- **Verify** with Playwright (install locally): run rebuilt app, screenshot home + each route at multiple viewports/themes, diff against live; iterate to parity.

## 8. Module Plan & Status  (see progress.md for live status)
- 01 capture ✅
- 02 design tokens + theme + fonts (Tailwind v4 `@theme`)
- 03 layout chrome (header, clock, cursor, theme/sound toggles, loading bar)
- 04 WebGL canvas shader (R3F + GLSL extraction + bloom)
- 05 hero + intro animation sequence
- 06 Work overlay + project grid data
- 07 Contact overlay + passcode-protected reveal
- 08 stickers / misc interactions
- 09 project MDX pages (×5)
- 10 verification & parity iteration

## 9. Open Questions / To-Verify
- Identify lib `v3.38.1` (`mode:global`).
- three.js exact revision.
- motion vs framer-motion package identity.
- Sticker physics engine (matter.js?) vs CSS.
- Passcode mechanism: pure client hash vs API route vs env.
- How fonts map exactly to `--font-sans/mono/mono-2` and weights/axes.
- Whether project pages are `.mdx` files or a CMS/structured data.
