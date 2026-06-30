# Reconstruction Progress (live status — read this first after any context reset)

Workspace layout:
- `_capture/`  — raw production mirror (curl). DO NOT edit; reference truth.
- `_analysis/` — analysis docs (this folder). `00-overview.md` = architecture source of truth.
- `haoqi-design/` — the reconstructed Next.js project (the deliverable).

Environment reality: NO Playwright/Context7/Browser MCP connected. Use `curl` for capture,
install Playwright locally (`npx playwright`) for screenshot verification. Node 18, npm 10.

## Status board
| # | Module | Status | Doc |
|---|---|---|---|
| 01 | Capture production mirror | ✅ done | _capture/, 00-overview.md §4 |
| 00 | Overview / architecture | ✅ done | 00-overview.md |
| -- | Scaffold Next.js project | ⏳ next | — |
| 02 | Design tokens + theme + fonts | ⬜ | 02-tokens-theme.md |
| 03 | Layout chrome (header/clock/cursor/toggles/loader) | ⬜ | 03-chrome.md |
| 04 | WebGL canvas shader (R3F + GLSL) | ⬜ | 04-webgl.md |
| 05 | Hero + intro animation sequence | ⬜ | 05-hero-intro.md |
| 06 | Work overlay + project grid | ⬜ | 06-work.md |
| 07 | Contact overlay + passcode reveal | ⬜ | 07-contact-passcode.md |
| 08 | Stickers / misc interactions | ⬜ | 08-stickers.md |
| 09 | Project MDX pages (×5) | ⬜ | 09-projects.md |
| 10 | Verification & parity iteration | ⬜ | 10-verify.md |

## Decisions taken
- Reuse owner's own assets verbatim (fonts/audio/images/GLSL). Forward-engineer clean React/Next source.
- Build order: foundation (scaffold+tokens) → home page (chrome+shader+hero+intro) → overlays → project pages → verify.
- Shader: extract embedded GLSL strings from chunks verbatim (most faithful to original source).

## Status update (2026-06-29, session 1)
DONE:
- Capture (HTML, 14 JS chunks, CSS, fonts, audio, 36 images, 3 GLTF models, routes, RSC) → `_capture/`.
- Analysis docs 00,02,03(chrome),04(webgl),05(home blueprint).
- Scaffolded `haoqi-design/` Next 16 + React 19 + Tailwind v4 + R3F + three + lenis + motion + zustand + postprocessing.
  Runs under **Node 22** (`export PATH="/Users/a1234/.nvm/versions/node/v22.22.2/bin:$PATH"`; Next 16 needs Node≥20.9). Dev server 200.
- Theme system (light/dark/system, .dark class, localStorage "theme", FOUC script). globals.css = full token set.
- Chrome: Header (logo, Work/Contact, THEME[A/L/D], SOUND[|/-\·] 130ms, Clock local-time + QWeather temp via /api/weather proxy, Coords NNNN X NNNN Y, RotatingGlobe SMIL). LoadingBar. Providers (Theme/ShellMedia/Pointer/Passcode/FullscreenTransition).
- Home content: Hero (+ProtectedText "TikTok" gate /2026), About+Signature(lime stroke-draw L/720), SelectedWork(10 cards, hover swap), Innovate (placeholder), ContactFooter. All text/links/grid match SSR.
- **WebGL 3D glass "hello" WORKS**: GLTF merge-load + dispersion shader + scene-FBO refraction (layer1 bg → layer10 glass). 18 shaders in `shaders/index.ts`. Verified via screenshots.

VISUAL PARITY (dpr1 screenshots): static layout/typography/theme/chrome ≈ excellent match. Glass hello shape perfect; color/brightness approximate (no fluid bg / no lens-flare glow yet).

KNOWN ISSUES / REMAINING:
- Glass black at **dpr2 in headless swiftshader** (works dpr1). Likely needs real-GPU verify or perf-tier uLoop clamp. Harness set to dpr1 for now.
- BackgroundGradient is a placeholder for the **fluid sim** (8 passes extracted, not wired). Lens-flare pass, sticker layers, warp-stripes, dot-grid overlay, camera parallax, scroll-driven glass rotation: extracted (04-webgl.md) but NOT wired.
- Intro stagger (HyperSpaceStaggerText) simplified to hard reveal. "Innovate" section is really an 8×vh scroll-scrubbed multi-stage sequence (not static).
- Lenis not yet wired (using scrollIntoView). Keyboard shortcuts (l/d/a/s) not added.
- Passcode unlock screen + /api/passcode route not built (ProtectedText uses prompt placeholder).
- Project pages (/adrive /reunimos /inspire_mono /wasm_design_utils /shore_icon /teambition) not built (MDX). cnt.gltf footer model + footer warp not wired.
- Work card thumbnails: simple img hover-swap (production uses sticker shader hover-reveal).

## Status update (session 2 — deep-fidelity workflow + WebGL fix)
- Ran a 11-agent Workflow (deep-fidelity): built 6 project pages, passcode system, Lenis+intro+scroll-scrubbed Innovate, and 3 WebGL pass ports (fluid/flare/sticker+warp+dotgrid). 10/11 returned (fluid agent's structured return failed on 529s but wrote its files). `tsc --noEmit` = 0 errors across everything.
- **Glass "hello" FIXED & looks right** (translucent/glossy blue, both themes, dpr2, real GPU). Root causes were: (1) missing `toneMappingExposure` uniform (ShaderMaterial doesn't auto-add it → color×0=black); (2) **Turbopack `.next` build cache served stale compiled shaders** — every shader edit needs a full `.next` wipe + dev restart to take effect (HMR alone does NOT recompile the GPU program). Final glass config: output computed color + `#include <colorspace_fragment>` only (dropped `tonemapping_fragment`), material `toneMapped={false}`. FBO decoupled into its own `bgScene` + `BackgroundDisplay` quad (composer-independent).
- IMPORTANT verify note: **use the real GPU** in Playwright (`--use-angle=metal --enable-gpu`), NOT swiftshader (software GL renders the glass black/wrong). shoot.mjs updated to GPU.
- 3D hello gated to home route only (`usePathname`). Project pages render clean.
- Passcode works end-to-end: GET /api/passcode → {"/2026":false}; POST {scope,code:"2026"} sets httpOnly cookie → {"/2026":true} → reveals "TikTok". Default code env PASSCODE_2026 ("2026").
- All routes 200: / adrive reunimos inspire_mono wasm_design_utils shore_icon teambition /unlock/2026 /api/passcode /api/weather. Mobile responsive verified.

### Remaining (enhancements / not blocking)
- Fluid sim + lens-flare composer: ports BUILT (`FluidPushPass.ts`, `LensFlarePass.ts`) but NOT mounted in MainCanvas — `@react-three/postprocessing` EffectComposer + the screen-space FBO need more integration work (earlier attempts were confounded by the stale-cache bug; worth retrying now that the real cause is known). Glass+gradient is the dominant visual and looks faithful without them.
- Sticker layers + warp-stripes: components built, not mounted (data-driven page wiring needed). DotGridOverlay mounted at opacity 0.
- Intro stagger (HyperSpaceStaggerText) + scroll-scrubbed Innovate: built; verify animation interactively.
- Project-page images load from the author's external blog host (mysite2026-blog-cyn6.vercel.app) via raw <img>; download to /public for full self-containment.

## Status update (session 3 — fix scroll-choreography, the real gap)
User flagged <50% fidelity. Rigorous full-scroll live-vs-local comparison revealed the WebGL is
**scroll-choreographed** (I'd built it as a static fixed hero — the #1 miss):
- Hero glass was `fixed` and overlapped EVERY lower section. FIXED: hero/warp/footer 3D content is
  now positioned by scroll (`scrollEnv.getScrollTopPx`), centred when its section is in view, scrolls away.
- Background is now scroll-driven (`BackgroundGradient` reads scroll → `skyAmount`): sky+caustics over
  hero & footer, fades to page bg through work, dark through innovate.
- Innovate: mounted a fullscreen **warp-speed hyperspace** (`WarpScreen` in MainCanvas, warpStripes shader,
  iTime preset to 2 for full streaks) + made Innovate text WHITE (was black text on black warp = invisible).
- Footer: mounted **cnt.gltf "CRAFT TASTE"** glass, centred behind the contact text (FOOTER_CENTER=1.0).
Result: hero/work/innovate/footer now follow the live choreography. Big jump from session-2 state.

Remaining polish: footer cnt glass renders a bit dark (refraction tuning); work-grid card sizing differs
from live; heart sticker missing in footer; fluid+flare still not mounted; project-page images load from
external blog host. Verify with `node scroll-capture.mjs <url> <label>` (real GPU) → shots/scroll-*/.

## Status update (session 4 — scroll fix + scroll-choreography refinements)
- **CRITICAL bug fixed**: page wouldn't scroll. Cause: the empty `ForegroundCanvas` placeholder was a
  full-screen z-30 layer with inline `pointer-events:auto`, eating all wheel/clicks. Now `pointer-events:none`.
  Also `BackgroundCanvas` set to `pointer-events:none`. **Verified wheel scroll works (3000px).**
- **CSS trap learned**: never put `transform` on the Shell reveal wrapper — it makes the position:fixed Lenis
  scroller relative to it and kills scrolling. Intro now fades with **opacity only**.
- **Innovate**: warp is now a FIXED fullscreen overlay (was a positioned plane that only showed at 60%).
  Opacity + intensity (iTime) driven by the main scroll loop across the whole 8-vh section (WARP_IN 0.31 →
  WARP_OUT 0.88). Density grows with scroll → matches live (sparse→dense). Innovate text forced white.
- **Footer**: cnt.gltf "CRAFT TASTE" centred behind contact text; sky-blue caustic bg. cnt glass still renders
  dark (tried lighter tint mix 0.28 + recomputeNormals — neither fixed it; likely the model's geometry/UVs).
- **Hero/sky**: scroll-driven BackgroundGradient (sky+caustics over hero/footer, page colour through work,
  warp covers innovate). Sky palette tuned bluer; sun glow + caustic streaks strengthened.
- Intro: opacity fade-in after a loading-bar ramp (not the exact per-word stagger yet).

REMAINING (honest, for morning): footer cnt glass dark; work-grid density/sizing vs live (cards + the rich
Reunimos collage image); fluid + lens-flare not mounted; per-word intro stagger; project-page external images;
heart sticker. Verify: `node scroll-capture.mjs <url> <label>` (GPU) + the composite scripts in scratchpad/verify.

## Status update (session 5 — THE glass fix + hero polish; pushed to GitHub)
GitHub: **github.com/CaliBG/haoqi-design** (private). git configured; commit at each milestone.

**ROOT-CAUSE FIX (the big one): glass rendered black for the whole project because R3F
SNAPSHOTS the `<shaderMaterial uniforms={X}>` object at creation** — mutating the useMemo'd
`X` never reached the GPU, so `uTexture` stayed null and the dispersion refracted nothing.
Fix: drive ALL glass uniforms through a **material ref** (`matRef.current.uniforms`) in
GlassModel (useFrame for uTexture/uScreenResolutionPx, useEffect for tint/brightness). This is
why brightness/tint tweaks had "no effect" earlier. After the fix the hello + footer cnt glass
both lit up to light sky-blue. ALSO: clip-space `vScreenUV` from the vertex shader (robust FBO
sampling, replaces gl_FragCoord/uScreenResolutionPx).

Hero polish (all committed/pushed):
- Glass tint saturated + uSpecularStrength 4.3 / uShininess 36 / uContrast 1.32 / uFresnel 1.6 →
  glossy defined sky-blue tubes with visible specular highlights (HELLO_TINT in MainCanvas).
- Glass arrow (cursor.glb) positioned lower-right of the wordmark.
- Faint design **GridOverlay** (12 column lines + crosshair marks), src/components/chrome/.
- Bolder, slowly-drifting diagonal **caustics** (uTime-animated) + brighter sky.

State vs live (GPU full-scroll): hero ≈ very close (glass/grid/caustics/arrow). Innovate ≈ close
(warp+white text). Footer glass now lit (defined blue). Work grid layout still differs.

DONE NOW: **lens-flare bloom integrated** — `<EffectComposer renderPriority={998}>` + LensFlarePass
in MainCanvas. It works (glass keeps its color + gains the live's glow/sparkle); the composer only
broke the glass before because of the uniform-binding bug, now fixed. Scroll still works (verified).
Flare may be a touch strong — tune LENS_FLARE_DEFAULTS (intensity/threshold/streakScale) if over-bloomed.

REMAINING: flare intensity tuning, work-grid density, footer heart sticker + top-center sticker,
fluid motion, per-word intro, project-page external images, mobile. Verify with GPU Playwright (`--use-angle=metal`); NEVER
swiftshader (can't run the dispersion shader). Every shader edit needs `rm -rf .next` to recompile.

## Status update (session 6 — interaction & animation effects; all pushed)
Driven by the discovery workflow → **_analysis/11-interactions.md** (73 effects cataloged, exact params).
Added this session (each committed to CaliBG/haoqi-design):
- **Fluid pointer ripple + lime trail** (FluidPushPass into the composer; per-frame pointer driver,
  0.9 decay, 600ms idle; trail pixelSize 16, color #c0fe04). The signature mouse-move effect.
- **ScrambleText** decode on chrome nav labels (load + hover).
- **Scroll-driven glass rotation** + gentle idle float (scrollSyncFactor 0.72).
- **Sticker particle system** (StickerParticles.tsx): 12 sticker textures → atlas InstancedMesh;
  ambient footer rain (continuous loop) + **click spawns a burst anywhere** (raycast→z0 plane).
  KEY: it lives in a **dedicated ForegroundCanvas** (no composer) — the EffectComposer was dropping
  the instanced draws; config scaled to our world (positionY 12 / fallDistance 28, z in front of bg quad).
- **Dot-hole route transition (C9)**: MaskedDotsEffect.ts (verbatim halftone-dot GLSL, pixelSize 32,
  holeRadius 2) + TransitionOverlay.tsx (radial-mask driver mesh + customCubic + dots composer, z-40
  demand canvas) + FullscreenTransitionProvider rewrite (cover→wait→reveal) + **TransitionLink** on
  logo/cards/passcode. Click a project card → dots close → navigate → reveal on the new page.
- **Camera parallax (A3)** real cK math (strength 1.4, Y 0.6×, rotate 0.12, lag 0.18, lookAt rot not origin).
- Correctness: theme cycle **light→dark→system**; coords click → scrollToTop.

R3F gotchas learned: (1) the EffectComposer silently drops continuously-updated InstancedMesh draws —
render such layers in a separate non-composed canvas. (2) `frameloop="demand"` overlay must call
`state.invalidate()` each frame to keep an animation going.

REMAINING (lower marginal value, in 11-interactions.md): B2 glass scroll-scrubbed rotation with EXACT
angle triples (hello 240/4/90, cursor 45/0/720, cnt −180/0) + damp(6); B6 warp tied to Innovate rect;
A6 pointer-orbit light; C15 mobile hamburger; keyboard shortcuts (l/d/a/s/t/b); off-home nav restore.

## Verify harness
`scratchpad/verify/shoot.mjs <baseUrl> <label> <waitMs>` → shots/<label>/. Live refs in shots/live (dpr2), local in shots/local (dpr1).
Run dev: `cd haoqi-design && (node22 PATH) && npm run dev` (bg). Live ref: `node shoot.mjs https://haoqi.design live 8000`.
