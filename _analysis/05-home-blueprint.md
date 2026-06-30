# Module 05 — Home Page Blueprint (full DOM + content, from SSR HTML + RSC)

The home is a **single long-scroll page**. Nav buttons "Work"/"Contact" smooth-scroll (Lenis) to
`#selected-work` / `#contact` (they are `<button>`, JS-driven, not anchors).

## Provider / React tree (from RSC flight)
```
<html lang=en suppressHydrationWarning><body>
 ThemeModeProvider              // light/dark/system, .dark class, localStorage
  ShellMediaProvider           // bgm audio + sound on/off state ("ShellMedia")
   PointerProvider             // global pointer position (cursor coords readout)
    PasscodeAccessProvider initialAccess={"/2026": false}   // passcode gate for /2026
     FullscreenTransitionProvider   // fullscreen page transition (project nav)
      <Shell 12/>              // chrome: header + loading + canvases
      <13>
       <14/>
       <15> <RouterOutlet 16> <template 17> {page} </></>
      IconMark 18              // metadata icon
```
Chunks for providers: `e553ef8…`, `d59f7a97…`, `1098c25…`, `1ed7a178…`.

## Layer stack (z-order) on home
1. **Foreground canvas** — `div.z-30.fixed.inset-0` (style pos:relative;overflow:hidden;pointer-events:auto) > div > `<canvas>`. Interactive WebGL (first in DOM).
2. **Loading bar** — `div.z-40.fixed` centered, `h-4 w-[140px]`, opacity transition 250ms cubic-bezier(0.25,1,0.5,1). Inner track `h-1.5 rounded-full bg-l3`, fill `bg-l1` width 0→100%, transition width 520ms cubic-bezier(0.22,1,0.36,1), will-change:width.
3. **Reveal wrapper** — `div.invisible.pointer-events-none.select-none` (becomes visible after intro). Contains header + scroll content.
4. **Background canvas** — `div.-z-1.fixed top-0 left-0 w-full h-dvh lg:h-screen` > div > `<canvas>` (LAST in DOM, behind content).

## Header (`header.z-50.fixed.inset-0 flex flex-col justify-between font-mono-2 text-l1`)
Top row (`px-4 lg:px-14 py-4 lg:py-7 text-base`):
- Logo `<a href="/">`: `haoqi` + `.design`, font-sans bold uppercase, style `font-variation-settings:"wght" 700,"wdth" 120`. Dotted hover border via `before:` pseudo (border-2 border-dotted, hover:before:border-l1).
- Right cluster (`hidden lg:flex … basis-1/2 xl:basis-1/3`): buttons **Work**, **Contact**; **THEME[A]** (role=button, aria-label="Theme: system"); **SOUND[|]** (role=button, aria-label="Sound playing, click to pause", aria-pressed=true, `inline-flex … normal-case`).
Bottom row (`px-4 lg:px-14 py-4 lg:py-7`):
- mobile clock `--:--` (`lg:hidden`); desktop clock `GMT+8 CN --:--` (`hidden lg:inline`).
- cursor coords `0001 X 0001 Y` (`hidden lg:inline lg:bottom-7 lg:left-1/2 lg:fixed -translate-x-1/2`, dotted hover).
All interactive bits wrapped so each text is `<span style=opacity:0><span>…</span></span>` (per-element intro reveal). Every nav item shares the dotted-border-before hover pattern + `transition-colors duration-300 ease-out`.

## Scroll content (fixed inset-0 > overflow-y-auto overscroll-contain no-scrollbar)
### Hero (`grid grid-cols-12 grid-rows-[auto_1fr] px-4 lg:px-14 py-18 lg:py-24 h-dvh lg:h-screen`)
Top block (`font-mono text-base`, lg:grid lg:grid-cols-12):
- `Design &<br/>Engineering` (hidden lg:block, col-span-3 xl:col-span-2 col-start-1, font-sans font-medium text-[4svw] sm:text-2xl lg:text-3xl leading-tight)
- `Thinking in systems. Designing with care.` (hidden lg:block, col-span-3 xl:col-span-2 lg:col-start-4 xl:col-start-5, text-balance)
- Intro paragraph (col-span-12 lg:col-span-6 xl:col-span-4 lg:col-start-7 xl:col-start-9, mt-auto lg:mt-0):
  `I'm Haoqi Wen, leading Design Engineering and AI exploration at [PROTECTED ■■■■■■], engineering, and AI at scale. Outside work, I build design tools for team efficiency.`
  - PROTECTED = inline masked widget: `<span role=button aria-label="Protected — enter passcode to reveal" class="inline-flex items-baseline gap-[0.12em] mx-[0.06em] cursor-pointer select-text">` containing 6× `<span class="inline-block min-w-[0.62em] text-center text-l1 tabular-nums select-text">■</span>`.
Headline (`self-end col-span-12 px-2 font-bold text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw] uppercase leading-none`, wdth 120):
  `I bring` / `craft & taste` / `to digital work` (3 lines).

### About (`grid grid-cols-12 px-4 lg:px-14 py-18 lg:py-24 lg:pb-28`)
- Signature SVG (col-span-12 sm:col-span-4 lg:col-span-3, `svg-sign -top-1/32 -left-1/12 absolute w-3/4`): viewBox 0 0 320 154, 4 `path.svg-sign__path` stroke `#C0FE04` (widths 4/4/4/5). Draw animation via inline `<style>`: `.svg-sign.is-drawing .svg-sign__path { animation: svg-sign-show 0s … var(--path-delay) forwards, svg-sign-draw var(--path-dur) cubic-bezier(0.65,0,0.35,1) var(--path-delay) forwards }`; keyframes draw→stroke-dashoffset:0, show→opacity:1. reduced-motion: no anim, offset 0, opacity 1. (sibling empty `.aspect-square`).
- Two paragraphs (col-span-12 sm:col-span-7 lg:col-span-8 sm:col-start-6 lg:col-start-5, gap-6, text-base lg:text-xl):
  - p.text-l1 (md:text-[4.2svw] text-xl leading-[1.3] md:leading-none, font tiktok): `I explore how to shape AI-era workflows with craft and taste, building the next generation of digital products.`
  - p.text-l2: `I'm building <a href="https://reunimos.cc">reunimos™</a>, and previously worked on Alibaba <a href="https://www.alipan.com/">aDrive</a>, <a href="https://www.teambition.com/">Teambition</a>, and 100offer.`
    - link style: `inline text-l1 underline underline-offset-[0.08em] decoration-solid decoration-(--label-3) transition-[text-decoration-color] duration-150 ease-out lg:[@media(hover:hover)]:hover:decoration-(--label-1)`

### Selected work (`section#selected-work px-4 lg:px-14 py-18 lg:py-24` > `div.grid.grid-cols-12 style=row-gap:0`)
Each card = `<article class="{gridClass}"><a class="group block space-y-3 p-2" aria-label="{name} - {year}[ (external)]" href|external><div aria-hidden class="relative w-full pointer-events-none select-none" style="aspect-ratio:1/1">[badge]</div><div class="flex justify-between items-center gap-3 min-w-0 text-xs lg:text-sm uppercase"><span class="flex-1 min-w-0 truncate">{name}</span><div class="flex items-center gap-2 sm:gap-3 font-mono-2 tabular-nums whitespace-nowrap shrink-0"><span>{year}</span>[<span class="hidden lg:inline-flex items-center gap-1"><span>{type}</span><span>↗</span></span>]</div></div></a></article>`
- badge (codingProject): `<span class="top-0 right-0 z-10 absolute bg-selection px-1 font-mono-2 text-black text-xs uppercase">Coding Project</span>`
- The thumbnail image is shown inside the aspect-square div (imageUrl, hover→hoverImageUrl); SSR markup leaves it empty (JS/img mount). Use imageUrl/hoverImageUrl from work data.

**Card list (in DOM order) with gridClass + href + year + flags + ext-label:**
1. Reunimos™ — `col-span-12 lg:col-span-8 lg:col-start-5` — /reunimos — 2024-2026 — Coding Project
2. Inspire Mono — `col-span-12 lg:col-start-1 lg:col-span-6 xl:col-span-5` — /inspire_mono — 2025 — Coding Project
3. Wasm design utils — `col-span-12 lg:col-span-6 xl:col-span-5 lg:col-start-7 xl:col-start-7` — /wasm_design_utils — 2025 — Coding Project
4. VectorSymbols — `col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-6 xl:col-span-3` — ext figma plugin 1255914175202017737 — 2023 — Coding Project — label "tools ↗"
5. DarkSide — `col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-10 xl:col-span-3` — ext figma plugin 986289377230504703 — 2021 — Coding Project — label "tools ↗"
6. aDrive 阿里云盘 — `col-span-12 lg:col-start-1 lg:col-span-4 xl:col-start-1 xl:col-span-3` — /adrive — 2020-2022
7. Shore Icon — `col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-5 xl:col-span-3` — /shore_icon — 2022
8. Teambition — `col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-9 xl:col-span-3` — /teambition — 2018-2020   ← internal route, not in earlier list
9. FoF: See Hear Touch — `col-span-6 lg:col-start-5 lg:col-span-4 xl:col-start-6 xl:col-span-3` — ext friends.figma … see-hear-touch — 2022 — label "event ↗"
10. FoF: Design System — `col-span-6 lg:col-start-9 lg:col-span-4 xl:col-start-10 xl:col-span-3` — ext friends.figma … design-system — 2021 — label "event ↗"

(Image basenames map: reunimos01/02, inspire_mono_01/02, wasm01/02, vs01/02, c4? , ali01/02=adrive, si/si02=shore_icon, tt01/02=teambition?, sd01/02, ds01/02, s01/02, m3. Confirm mapping in work module.)

### "Innovate with purpose" (sticky parallax)
`div.relative style=height:8px` > `div.top-0.sticky grid grid-cols-12 grid-rows-6 px-4 lg:px-14 py-18 lg:py-24 style=min-height:1px` > `div.col-span-12.row-span-6 flex flex-col justify-center items-center font-bold text-[7.2svw] lg:text-[6.8svw] uppercase leading-none` (wdth 120): `Innovate` / `with` / `purpose` (each `<span style=opacity:0>`). The 8px outer height + sticky inner = scroll-pinned reveal.

### Contact footer (`footer#contact z-10 relative flex flex-col justify-center p-6 lg:p-16 h-dvh lg:h-screen pointer-events-none`)
Big text (3 grid rows, font-bold uppercase wdth 120, text-[7.2svw] lg:text-[6svw] 2xl:text-[5svw] xl:text-[5.6svw]):
- `Let's` (col-span-6 md:col-span-5 xl:col-span-4 md:col-start-2 xl:col-start-3 text-left) + `Create` (col-span-6 … text-right)
- `Something` (col-span-12 md:col-start-2 xl:col-start-3 text-left)
- `Extraordinary` (col-span-12 md:col-end-12 xl:col-end-11 text-right)
Bottom links (`absolute inset-0 flex flex-col justify-end px-4 lg:px-14 py-18 lg:py-24 font-mono-2 text-sm lg:text-base`):
- row: `mailto:curiosity.wen@gmail.com` (left) | cluster: Twitter/X (https://twitter.com/wenhaoqi), Figma (https://www.figma.com/@wenhaoqi), GitHub (https://github.com/wenhaoqiasd)
- link style: `block relative p-2 before:absolute before:inset-0 before:border-2 before:border-dotted before:border-transparent lg:hover:before:border-l1 active:before:border-l1 uppercase before:transition-colors before:duration-200 cursor-pointer pointer-events-auto`

## Intro reveal pattern
Every text node is wrapped `<span style="opacity:0"><span>{text}</span></span>`. The whole content tree is inside `div.invisible`. After fonts load + loading bar reaches 100%, JS removes `invisible`, fades each `opacity:0` span in (staggered word/line reveal), and triggers `.svg-sign.is-drawing`. Header items animate `opacity:0`→1 too. (Confirm exact stagger timings via chrome subagent / live observation.)

## VISUAL TRUTH (from live screenshots, desktop 1440×900)
- **Foreground canvas (z-30):** giant glossy **3D glass "hello"** wordmark (lowercase, script/handwritten flowing style) centered; translucent blue jelly/glass material with refraction + **chromatic dispersion** (uIorR/G/B), fresnel rim, bright specular highlights, soft contact shadow. Plus a small **3D glass arrow** (paper-plane/cursor) lower-right. Pointer-reactive.
- **Background canvas (-z-1):** soft gradient + **caustic light streaks** (sunlight-through-water). LIGHT theme = sky-blue→white with bright caustics; DARK theme = royal/navy blue gradient. Material/scene reacts to theme.
- **Header letters indicate state:** `THEME[A|L|D]` (A=auto/system, L=light, D=dark). `SOUND[|]`→ animated spinner cycling `| / - \` while playing.
- **Clock:** desktop `GMT+8 CN HH:MM TT°C` (timezone label "CN" + live time + **temperature**, e.g. `19:49 26°C`). Mobile shorter.
- **Coords:** bottom-center `NNNN X NNNN Y`, zero-padded 4 digits, live pointer (e.g. `0720 X 0450 Y`).
- **Globe icon** bottom-right corner (small ⊕/globe glyph, `IconMark`?).
- Faint **layout grid overlay** possible (subtle column lines + corner crosshair ticks) — verify if real component or screenshot artifact.
- Headline "I BRING CRAFT & TASTE TO DIGITAL WORK" is heavy condensed (wdth 120), black(light)/white(dark).

## Contact facts (for reuse)
email curiosity.wen@gmail.com · Twitter @wenhaoqi · Figma @wenhaoqi · GitHub wenhaoqiasd · building reunimos.cc
