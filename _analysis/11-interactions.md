# 11 — Interaction & Animation Master Spec (haoqi.design)

Reverse-engineered from the deployed minified production chunks
(`_capture/_next/static/chunks/*.js`), cross-checked against the current
Next.js reconstruction in `haoqi-design/src`. Every effect below lists:
**Trigger · Behavior · Exact params · Source · Status · Build plan.**

Status legend: **done** = faithful in reconstruction · **partial** = present
but math/wiring diverges · **missing** = not built.

Chunk shorthand:
- **CHROME** = `1ed7a178f7acd3df.js` (header, theme/sound, coords, scrollbar, providers)
- **WEBGL** = `7758f29a8aeb1c60.js` (R3F scene, fluid, glass, warp, stickers, dot-grid, camera)
- **TRANS** = `d59f7a97fb1c563f.js` (startNavigation, passcode unlock screen, masked-dots)
- **ORCH** = `e553ef8ae208a000.js` (transition orchestrator, scroll-edge shortcuts, MaskedDotsEffect)

Verified spot-checks (this pass): theme cycle literal `["light","dark","system"]`
(CHROME) — reconstruction has it reversed; `setPointerPixelSize(16)` (WEBGL) —
reconstruction uses 11; `scrollSyncFactor:.72` (WEBGL); lime `#c0fe04` (WEBGL);
camera `min:24,max:32` (WEBGL); keyboard `"l"===…toLowerCase()` and `"s"===t.key`
(CHROME); `scrollToEdge` + `topKey/bottomKey "t"/"b"` (ORCH); `uHoleRadius`
masked-dots (ORCH).

---

## A. Pointer-move effects (cursor moving, not clicking)

### A1. Global pointer source (PointerProvider → uv + inside) — **partial · HIGH**
- **Trigger:** window `pointermove` + `pointerdown` + `pointerover` (capture:true, passive:true); reset on window `blur`, document `mouseleave`, `visibilitychange`.
- **Behavior:** ONE global listener feeds a shared normalized pointer consumed by ALL pointer effects. Stores a `THREE.Vector2` uv (default 0.5,0.5) + external snapshot `{x,y,inside}`. Move marks `inside=true`; blur/leave/hide reset `{x:.5,y:.5,inside:false}`. Emission coalesced to ONE rAF/frame (single-flight; skips if unchanged). `insideRef` read live inside `useFrame` loops.
- **Params:** `uv.x = clientX / max(1,innerWidth)`; `uv.y = 1 - clientY / max(1,innerHeight)` (Y FLIPPED, bottom=0 top=1). Reset `{x:.5,y:.5,inside:false}`.
- **Source:** CHROME @~379780–381300 (module 16265; `PointerProvider` @~380042; exports `usePointer`/`usePointerPosition`).
- **Status:** `PointerProvider.tsx` has only `pointermove`; `stores/pointer.ts` stores `{x,y,nx,ny}` with **no `inside`** flag and **no reset handlers**. rAF single-flight already present.
- **Build plan:** (1) Add `pointerdown` + `pointerover` listeners (set inside=true). (2) Add `inside:boolean` to store; add `blur` / document `mouseleave` / `visibilitychange` handlers → `{x:innerW/2, y:innerH/2, inside:false}`. (3) Keep rAF single-flight. (4) Expose a uv matching source convention (`uv.x=clientX/w`, `uv.y=1-clientY/h`) so downstream parallax/light/fluid line up. The `inside` flag is load-bearing — many effects gate on `insideRef`.

### A2. Header pointer coordinate readout (`#### X #### Y`) — **done (verify) · MED**
- **Trigger:** pointer position change (subscribes to pointer snapshot).
- **Behavior:** bottom-center fixed text shows live cursor px, zero-padded to 4 digits (`0742 X 0413 Y`). Pre-move shows `0000`/`0001` (scramble seed, not a constant). Also clickable → scroll to top (see C5).
- **Params:** `displayX = round(uv.x * winW)`; `displayY = round((1-uv.y) * winH)`; `padStart(4,'0')`; template `${px} X ${py} Y`.
- **Source:** CHROME header consumption @~490170–490230.
- **Status:** `Coords.tsx` renders `pad4(x) X pad4(y) Y` from raw store `{x,y}` px — visually correct. (Reconstruction store already holds raw `clientX/Y`, so no `(1-y)` flip needed — equivalent.)
- **Build plan:** Confirm pad4 uses raw clientX/clientY. Add the `onClick` (see C5). No math change.

### A3. Camera parallax (offset + rotation + look-at, lerp lag) — **partial · HIGH**
- **Trigger:** pointer uv each frame (`useFrame` priority -2) when `parallaxEnabled && pointer set && width≥1024`.
- **Behavior:** camera shifts + rotates toward pointer; X full strength, Y 0.6×. `lookAt` a pointer-offset target so the whole scene tilts. Offset/rotation lerped toward target with lag 0.18 (inside) / 0.05 (leave). Camera Z eases `restZ+8 → restZ` over 1.2s on ready (custom cubic). Outside/mobile → lerp to zero, `lookAt(0,0,0)`.
- **Params (Leva defaults):** `parallaxStrength=1.4, parallaxLag=0.18, parallaxRotate=0.12, leaveParallaxLag=0.05`. Per-frame: `ex=(0.5-uv.x)*2; ey=(0.5-uv.y)*2; offsetTarget=(ex*1.4, ey*1.4*0.6, 0); rotTarget=(-offset.x*0.12, -offset.y*0.12, 0); lag = inside?0.18:0.05; offset.lerp(offsetTarget,lag); rot.lerp(rotTarget,lag); camera.position=(base+offset); camera.lookAt(rot.x,rot.y,0)`. FOV: horizontal-fov 60 (≥1024) / 38 (<1024) → vertical-fov from aspect.
- **Source:** WEBGL `cK` @382300–384200; instantiated @386103; Leva params @385900.
- **Status:** `MainCanvas.tsx` @~238 does a one-axis simplified parallax: `camera.position.x += (nx*0.8 - x)*0.06; …*0.6…; camera.lookAt(0,0,0)`. Constants 0.06/0.8/0.6 and origin-lookAt are all wrong.
- **Build plan:** Replace with the real `cK` math: cache base xy first frame; `ex/ey` as above; `offsetTarget=(ex*1.4, ey*1.4*0.6,0)`; `rotTarget=(-offset.x*0.12, -offset.y*0.12,0)`; `lag=insideRef?0.18:0.05`; `position=base+offset`; `camera.lookAt(rot.x,rot.y,0)` (NOT origin); gate `width>=1024 && pointer present`; outside → lerp offset/rot→0 (lag 0.18), `lookAt(0,0,0)`. Optional Z ease `restZ+8→restZ` over 1.2s on ready.

### A4. GPU fluid pointer splat (velocity injection) — **done · HIGH**
- **Trigger:** pointer movement each frame in EffectComposer host `useFrame` (priority 0); gated `inside && !reducedMotion && !solidMode && width≥1024`.
- **Behavior:** moving cursor injects velocity into a GPU fluid sim that displaces the whole scene (UV warp + spectral chroma) → liquid push/ripple behind cursor. When pointer off-canvas/disabled, `pointerDelta` decays ×0.9/frame (inertia). Sim auto-disables after 600ms of no real movement.
- **Params:** `px=uv.x*W*dpr; py=uv.y*H*dpr; dpr=min(getPixelRatio(),2)`. `pointerDelta = prevPx>=0 ? (px-prevPx, py-prevPy) : (0,0)`; off → `×0.9`. `speedSq>1 → lastMoveTime=now`; `idle=(now-lastMoveTime)>600ms`. Vorticity splat GLSL: `mouseUv=uPointer/max(uResolution,1e-4); diff=vUv-mouseUv; diff.x*=uResolution.x/uResolution.y; mask=exp(-dot(diff,diff)/max(uSplatRadius,1e-4)); velocity += (uPointerDelta/uResolution)*mask*uSplatForce`. Defaults: `uSplatRadius=max(0.002*1.5,5e-4)=0.003; uSplatForce=max(3000*1,0)=3000; uChromaticBoost=max(0.002/0.004,0)=0.5; uDisplacementStrength=0.3; velocityDissipation=3; pressureIterations=4; simResolution=160; curlStrength=0`.
- **Source:** WEBGL host useFrame @379000–381200; `cO/FluidPushPass` ctor @~358522; splat GLSL @~360727.
- **Status:** `FluidPushPass.ts` + `MainCanvas.tsx` port faithfully (radius/force, 0.9 decay, 600ms idle, NDC→px×dpr, dpr clamp). Keep as-is. (One trail divergence below.)
- **Build plan:** none for the splat itself.

### A5. Lime pointer trail (16-slot ring, halftone dots) — **done (1 fix) · MED**
- **Trigger:** pointer movement via `fluid.updatePointer(uv, enabled, dt)`; only when `inside && overlay enabled`.
- **Behavior:** brand-lime halftone dot trail follows the cursor as discrete pixel-grid cells lighting up where recent pointer cells were, fading out. Pointer quantized to a pixel cell; new sample pushed (ring shift) only when the cell changes (spatial, not temporal). Each slot decays each frame. Drawn in fluid display pass as circle-masked cell fill.
- **Params:** array length 16, `uTrailCount=14`. `cellW=max(pixelSize/cssRes.x,1e-6)`, `cellH=max(pixelSize/cssRes.y,1e-6)`, **`pixelSize=16`**. Decay: `trailStrength[i]=damp(strength,0,2,dt)`. New cell → ring shift, `trail[0]=uv; strength[0]=1`. Disabled → `lastCell=(-1,-1)`. Display: `uPointerColor=#c0fe04` (NOT themed), `uPointerOpacity=1`, `uPointerDotRadius=0.8`, `uPointerPixelSize=16`. Shader: `cssPixelSize=uPointerPixelSize*max(dpr,1); circleMask=smoothstep(radius, radius-aa, dist), aa=fwidth(dist)*1.5`.
- **Source:** WEBGL `cP` @358522 (`cF='#c0fe04'`); display GLSL trail @367626; host sets `setPointerPixelSize(16)`.
- **Status:** `FluidPushPass.ts` ports ring/damp(2)/count-14/radius-0.8 faithfully. **Divergence:** `MainCanvas.tsx` @142 calls `fluid.setPointerPixelSize?.(11)` — source uses **16**.
- **Build plan:** change `11 → 16` in `MainCanvas.tsx`. Color `#c0fe04` correct, do NOT theme it.

### A6. Pointer-orbit light direction (glass + warp `uLight`) — **missing · MED**
- **Trigger:** pointer uv each frame (raycast onto z=0 plane) in each model's `useFrame` (priority -2); active only `inside && width≥1024`.
- **Behavior:** specular glint on refractive glass (hello/cursor/cnt) AND the warp model is lit from a virtual light that ORBITS toward the cursor. Pointer NDC raycast onto z=0; light angle eases toward the hit point's angle around origin at fixed radius → glint slides around the wordmark. Outside → light returns to rest angle. Orbit lerp is frame-rate-independent (exp decay).
- **Params:** factory `ca()`: `restLight=(4,9) → r=hypot(4,9)≈9.85, restAngle=atan2(9,4)≈1.156`. `ndc=(2*uv.x-1, 2*uv.y-1)`; raycast Plane(normal (0,0,1), const 0) → hit `s`; `targetAngle = (inside && hit && (-s.x)²+(-s.y)²>1e-6) ? atan2(-s.y,-s.x) : restAngle`. Shortest-arc: `m=atan2(sin(t-cur),cos(t-cur)); cur += m*(1-exp(-6*dt))`; `light=(r*cos cur, r*sin cur)`; `uLight=(light.x, light.y, lightZ)`, `lightZ=0.5` glass / from config for warp.
- **Source:** WEBGL `ca()` factory @312421; glass `cp.update` @323781; warp `cx.update` @339099.
- **Status:** `GlassModel.tsx` has NO `uLight` uniform/animation; `WarpStripes.tsx`/`WarpScreen` leave `uLight` static `(4,9,0.5)`.
- **Build plan:** add a light-orbit helper (port `ca()`): keep `cur` angle, `r=hypot(4,9)`, `restAngle=atan2(9,4)`. Each frame in glass + warp: raycast pointer NDC onto z=0 via the R3F camera; `inside && hit → target=atan2(-hit.y,-hit.x)`, else restAngle; `cur += shortestDelta*(1-exp(-6*dt))`; set `uLight=(r*cos cur, r*sin cur, 0.5)`. Requires the glass dispersion shader to consume `uLight` (add uniform).

### A7. Sticker layer hover halftone-reveal — **done · LOW**
- **Trigger:** `pointerenter/pointerleave/focusin/focusout` on the sticker's DOM target (mouse pointerType + inside-rect guard).
- **Behavior:** hovering the overlaid element ramps `uHoverRevealProgress` 0→1, expanding a halftone-dot reveal of `mapHover` over `map`. Linear ramp toward target then cosine-eased.
- **Params:** `step = min(dt,0.1)/0.42` toward target (1 hovered / 0 not), snap >0.999→1, <0.001→0. Shader: `uHoverRevealProgress = 0.5 - 0.5*cos(PI*clamp(m,0,1))`. `uDotPixelSize=18`.
- **Source:** WEBGL sticker `cw/cE` useFrame @354086; hover listeners @353705.
- **Status:** `StickerLayer.tsx` ports this (listeners + `dt/0.42` + cosine ease). Matches.
- **Build plan:** none (depends on the layer data list being populated to be visible).

### A8. Vignette/swirl/sine/shatter/bokeh post-FX pointer tracking (`uMousePos`, OFF by default) — **missing · LOW**
- **Trigger:** pointer uv each frame in secondary post-FX host (`sz/sV`) useFrame; smoothed, copied into materials.
- **Behavior:** a secondary fullscreen stack (vignette+swirl+sine+shatter+bokeh, mounted `<sV/>`) holds a smoothed pointer effects CAN center on. Smoothed pointer lerps toward live uv and is copied into each `uMousePos` (shatter `uPos`). BUT each effect gates via `mix(vec2(0.), uMousePos-0.5, uTrackMouse)`; shipped config has `uTrackMouse=0` → pointer term zeroed → tracked/smoothed but visually inert.
- **Params:** `b.lerp(target,lag)`, `target=clamp(uv,0,1)` inside else leave-target; `lag=inside?0.1:0.05`. Reduced-motion fixes pointer `(0.5,-0.1)`. Config: swirl{r .25, angle .1, mix .5}, sine{freq .35, amp 1.18}, shatter{amount 1, spread .9, -45°}, bokeh{r .754, tilt .5, trackMouse:0}, smoothing .1, leaveSmoothing .05.
- **Source:** WEBGL host @219557–219893; config `ks` @220944; shaders @208818/209390/211973/215061; mounted @386783.
- **Status:** entire secondary stack absent from reconstruction.
- **Build plan:** DEPRIORITIZE for pointer fidelity (trackMouse=0 → inert). If ported later: smooth pointer lerp 0.1/0.05, reduced-motion `(0.5,-0.1)`, copy `uMousePos`/shatter `uPos`, keep `uTrackMouse=0`.

> Note (CORRECTIONS): the warp model's `restScale/scaleSmoothing/maxScale/scaleSpinDegrees` are **scroll-driven, NOT pointer-proximity** — see B6. The custom scrollbar thumb is a **drag** (C13), not free parallax. There is **no** Matter.js sticker-grab and **no** globe-drag (C16).

---

## B. Scroll-driven effects (Lenis choreography)

### B1. Glass model vertical world-Y (scrollSyncFactor 0.72) — **partial · HIGH**
- **Trigger:** scroll (Lenis); each model bound to a named section (`banner`/`footer`), updates only while that section `isSectionInViewport`.
- **Behavior:** each model's group Y tracks its section's content centre as you scroll, at a fraction of full scroll speed (parallax).
- **Params:** `worldY = (0.5 - (anchorDocY+offset)/vhPx)*viewportWorldHeight + (scrollTopPx/vhPx)*viewportWorldHeight*scrollSyncFactor`; `position.y = worldY + modelPosition.y + floatOffset`. `anchorDocY = topDocY + 0.5*height`. `viewportWorldHeight = camera viewport height at model z`. `floatOffset = 0.18*sin(1.2t)+0.06*sin(0.6t)` (desktop, floatingMotion). `scrollSyncFactor`: hello=0.72, cursor=0.72, cnt=1. modelPositions: hello [-0.1,0,2]; cursor [11.6,-4.2,-3] desktop / [6.6,-5.6,-3] mobile; cnt scale 19. `isSectionInViewport`: `o=topDocY-scrollTop; o+height>0 && o<vh`.
- **Source:** WEBGL @~321900 (position branch) + @221700 (`scrollSyncedWorldYFromAnchorDocY`/`isSectionInViewport`) + @385900 call sites.
- **Status:** `MainCanvas.Scene` uses an ad-hoc `place()/centerFrac` map and approximate per-model rotation, not section-anchored placement.
- **Build plan:** maintain `sections=[{name:'banner',ref:hero},{name:'footer',ref:footer}]` measured each frame (`getBoundingClientRect` vs Lenis container → topDocY/height). Compute `worldY` via the exact formula with `scrollSyncFactor` 0.72 (hello/cursor) / 1 (cnt); gate visibility on `isSectionInViewport`; add float `0.18*sin(1.2t)+0.06*sin(0.6t)` desktop.

### B2. Glass scroll-scrubbed rotation (before→rot→after, damp 6) — **missing · HIGH**
- **Trigger:** scroll; from how far the model's section entered/left the viewport.
- **Behavior:** entry/after progress drives a two-stage rotation lerp, then critically-damped each frame.
- **Params:** `i=(scrollBottom - sectionTopDocY)/vh; entry=clamp(i,0,1); after=clamp(i-1,0,1)`. `target=lerp(before, rotation, entry)`; if after set `target=lerp(target, afterRotation, after)`. `rotation.{x,y,z}=damp(cur, target, 6, dt)` (degrees→radians). hello: before `[0,240,0]`, after `[0,90,0]`, rot `[0,4,0]`. cursor: tilt `[0,0,45]`, before `[0,0,0]`, after `[0,720,0]`. cnt: before `[-180,0,0]`, rot `[0,0,0]`, no after. Group hierarchy: scroll-Y > tilt > animated-rot > inverse-tilt > mesh.
- **Source:** WEBGL @~322900 (entry/after) + @323300 (lerp+damp) + @318600 (rotation memos) + @385900.
- **Status:** reconstruction uses a simplified `prog*0.45*0.72` style rotation with no entry/after stages, no damp(6), no nested tilt groups.
- **Build plan:** compute `entry/after` per model; lerp `before→rot` by entry then `→after` by after; `damp(λ=6)` each axis; use the exact angle triples; nest groups scroll-Y / tilt / animated-rot / inverse-tilt / mesh.

### B3. Innovate 8×vh sticky multi-stage section — **done · HIGH**
- **Trigger:** scroll into the Innovate "hyper-space" section. Outer wrapper `8*vh`; inner `position:sticky top:0` (pinned 8 viewports).
- **Behavior:** `segmentIndex=clamp(floor(max(0, scrollTop-section.y)/vh),0,7)` selects a stage: `[0,1]` primary, `[2,3]` secondary, `[4,5]` ring+copy, `[6,7]` end. seg0 reveal `into >= -0.2*vh`. `stageScrollProgress01=clamp((into - a*vh)/((b+1)*vh - a*vh),0,1)`.
- **Params:** `height=8*vh`; sticky `minHeight=vh`; ranges `[[0,1],[2,3],[4,5],[6,7]]`; reveal `-0.2*vh`; text `text-[7.2svw] lg:text-[6.8svw]`; per-line `groupDelayMs=100*i`.
- **Source:** WEBGL @392800 (segment math) + @394400 (stages).
- **Status:** `Innovate.tsx` faithful (stages, ranges, 8*vh, sticky grid, stageScrollProgress01).
- **Build plan:** only wire the section text color to the arrow-fullscreen threshold (B4).

### B4. Innovate text-color flip (arrow-fullscreen ≥ 0.5 → text-white) — **missing · MED**
- **Trigger:** `arrowFullscreenProgressStore.dampedScaleT` (warp cursor's normalized scale) crossing 0.5.
- **Behavior:** `useArrowFullscreenPastThreshold(0.5)` → boolean; Innovate root switches `text-l1` → `text-white` with `transition-colors duration-300 ease-out`. Store updated each frame from warp `uStripeReveal`.
- **Params:** threshold 0.5 (gte); `ARROW_FULLSCREEN_DOM_COLOR_TRANSITION='transition-colors duration-300 ease-out motion-reduce:transition-none'`; store updates when `|Δ|>0.001`.
- **Source:** CHROME @486800 (store + hook) + WEBGL @396100 (Innovate uses it) + @339414 (`setDampedScaleT`).
- **Status:** Innovate uses hardcoded color; no shared store exists.
- **Build plan:** add a tiny external store (subscribe/getSnapshot) holding `dampedScaleT`, set from warp stripeReveal each frame; expose `useArrowFullscreenPastThreshold(0.5)`; in `Innovate.tsx` use `d ? 'text-white' : 'text-l1'` + the transition class.

### B5. Innovate ring progress (c7) dot sweep — **done · MED**
- **Trigger:** seg1 `stageScrollProgress01` 0..1.
- **Behavior:** 7 clipped ellipses sweep around a square window forming a ring.
- **Params:** viewBox 344; enterSpan 300; exitSpan 345; cycleDist 300/600; `radius=sqrt(150²-(t-150)²)`; `cx=172, cy=22+local, rx=radius, ry=0.1*rx`; clip `20,22 324,22 324,322 20,322`; strokeWidth 2 non-scaling; stroke `#C0FE04`.
- **Source:** WEBGL `c7/c8` from `fm`.
- **Status:** `Innovate.tsx ProgressRing/layoutRing` matches.
- **Build plan:** none.

### B6. Warp "arrow grows to fullscreen" → uStripeReveal + iTime (blue→black) — **partial · HIGH**
- **Trigger:** a glass cursor (cursor.glb) tracks the Innovate "hyper-space" target rect; scale grows (pointer proximity + auto-peak) and as it fills the screen the stripe reveal ramps. **Scale/spin are SCROLL-driven, NOT pointer proximity** (only pointer input is the orbit-light A6).
- **Behavior:** `iTime = 2*clamp((vh - rectTop)/max(1, vh+rectHeight), 0, 1)` (0→2 as target scrolls past top). `uStripeReveal = clamp((scale-restScale)/(maxScale-restScale),0,1)`, scale damped toward target at `scaleSmoothing`. Spin from reveal. `uStripeReveal` feeds the arrow-fullscreen store (B4).
- **Params:** `restScale=0.1; scaleSmoothing=32` (`damp(cur,target,32,dt)`); `autoPeakPadding=1.64`; `maxScale ≈ hypot(viewportW,H)*1.64/radius`; `scaleSpinDegrees=180` (home instance; component default 360 → `degToRad`); `refMarginPx=120`; `uScrollDuration=2`; colors accent/stripeA `#009dff`, stripeB `#64c3ff`.
- **Source:** WEBGL @337600 (warp useFrame) + @333452 (`cx` props) + @388560 (home `scaleSpinDegrees:180`).
- **Status:** reconstruction `WarpScreen` is a fixed fullscreen quad with `opacity=smoothstep(scrollP)` over a guessed `[0.31,0.88]` and `iTime=through*2`. A separate `WarpStripes.tsx` component exists but is unused.
- **Build plan:** ideally render the cursor.glb warp mesh tracking the Innovate rect; `iTime=2*clamp((vh-rectTop)/(vh+rectH),0,1)`; drive `uStripeReveal` from a scale ramp (restScale 0.1→maxScale, damp 32) and publish to the arrow-fullscreen store. If keeping the simplified quad, at minimum map iTime/opacity to the measured Innovate rect (not global scroll fraction) and feed stripeReveal to the text-color store.

### B7. Dot-grid overlay opacity scroll-reveal (`sI`) — **missing · MED**
- **Trigger:** scroll; computed once per frame in the home orchestrator (`fb`) into module global `sI`.
- **Behavior:** dot grid fades in after leaving the hero, fades out as the footer approaches.
- **Params:** `sI = clamp((vh - bannerBottomPx)/(vh - 0.25vh),0,1) * clamp((footer.y - scrollTop)/vh,0,1)`, where `bannerBottomPx = banner.y - scrollTop + banner.height`. `uOpacity = sT(sI)`. `uPixelSize=4; uRadiusScale=0.9`; colors dark `#0F1111` / light `#FBFAF4`. `sI` also drives camera-Z dolly (B8) and frame-skip tier.
- **Source:** WEBGL @403700 (`sI`) + @203500 (`sT`/`s1` DotGridOverlay useFrame).
- **Status:** `DotGridOverlay` receives hardcoded `opacity={0}`; `sI` not computed.
- **Build plan:** compute shared `sI` each frame from banner/footer rects (formula above), feed to `DotGridOverlay uOpacity`. Keep pixelSize 4 / radiusScale 0.9 / theme colors.

### B8. Camera-Z scroll dolly (24→32) + intro dolly — **missing · MED**
- **Trigger:** scroll progress `sI` sets resting camera distance; an intro ramp dollies in on first ready.
- **Behavior:** camera pulls back as you scroll; intro eases distance in.
- **Params:** `restZ = lerp(24, 32, clamp(sI,0,1))` (desktop `min:24,max:32`, mobile same). Intro `y` ramps 0→1 over 1.2s (gated on ready); `camera.position.z = lerp(restZ+8, restZ, customCubic(y))`. fov 60 desktop / 38 mobile (horizontal→vertical fov for aspect).
- **Source:** WEBGL @381140 (`cK` camera, restZ from sI, intro cubic).
- **Status:** `MainCanvas` fixes camera z=22; no scroll dolly, no intro.
- **Build plan:** `camera.position.z = lerp(24,32, sI)` each frame, plus 1.2s intro from `restZ+8→restZ` with cubic ease.

### B9. SVG signature draw-on-scroll (stroke-dashoffset) — **partial · MED**
- **Trigger:** About signature SVG entering viewport: `useHasEnteredViewport({once:false, threshold:0.15, rootMargin:'0px 0px -8% 0px'})` toggles `.is-drawing`.
- **Behavior:** per path `len=getTotalLength(); dur=len/720; delay` accumulates from 0.5s, `+= dur+0.03`; CSS animates `svg-sign-draw` (dashoffset→0) `cubic-bezier(0.65,0,0.35,1)` + `svg-sign-show` (opacity). Replays each re-entry (once:false).
- **Params:** threshold 0.15; rootMargin `0px 0px -8% 0px`; `dur=len/720`; initial 0.5s; gap 0.03s; stroke `#C0FE04`; 4 paths w 4/4/4/5; reduced-motion → instant.
- **Source:** WEBGL @398700 (`fy`).
- **Status:** `Signature.tsx` has exact path math/CSS but adds `is-drawing` on mount via rAF, not on IntersectionObserver.
- **Build plan:** gate on `useHasEnteredViewport({once:false, threshold:0.15, rootMargin:'0px 0px -8% 0px'})` so it draws on scroll-into-view and replays on re-entry.

### B10. Sticker layers hover dot-reveal + theme polarity — **done · MED**
- **Trigger:** pointer enter/leave/focus over each work-card / About-signature DOM target. Each sticker is a fullscreen quad whose `uRect` tracks the target's `getBoundingClientRect`.
- **Behavior:** `uHoverRevealProgress` ramps `min(dt,0.1)/0.42` then cosine ease. `uPolarityPositive` ramps toward `dark?1:0` at `dt/0.8` then easeInOutCubic. `uCurlStrength` from pointer speed. `uRevealProgress` stays 1. Culled off-screen (margins 0.25h / -2h / 3h).
- **Params:** hover rate `1/0.42s`; polarity rate `1/0.8s`; cull top `0.25*H`, off if `bottom<-2H || top>3H`. layers = `[{about, /img/m3.png, aboutSig}, …workCards{img,hoverImg,ref}]`.
- **Source:** WEBGL @354200 + @403200 (layer list incl about/m3.png).
- **Status:** `StickerLayer.tsx` matches hover/polarity/cull math.
- **Build plan:** ensure the data-driven layer list includes the About signature sticker (/img/m3.png) + each work card with `uRect` synced to DOM rects. (`uRevealProgress` intentionally fixed at 1.)

### B11. Sticker reveal WIPE (`uRevealProgress`) — capability present, NOT scroll-driven — **done · LOW**
- **Trigger:** none on home (`uRevealProgress` only ever set to 1).
- **Behavior:** shader supports a directional reveal wipe but production never animates it on home stickers.
- **Params:** `uRevealProgress=1, uRevealSoftness=0, uRevealDirection=1` held constant.
- **Source:** WEBGL @347400 + @353808 + @351300.
- **Status:** reconstruction holds `uRevealProgress=1`.
- **Build plan:** leave at 1.0; do NOT add a scroll wipe.

### B12. FBO refraction + lens-flare scroll gating — **partial · LOW**
- **Trigger:** whether `banner`/`footer` section is in viewport (a glass wordmark on screen).
- **Behavior:** background→FBO refraction and lens-flare pass run only when a glass-hosting section is visible (`anySectionInViewport(['banner','footer'])`); idle through the middle. Frame-skip tier scales with `sI`.
- **Params:** glass/bright section names `['banner','footer']`; frameSkip(sI): mobile 3, sI>0.75→4, >0.5→2, else 1.
- **Source:** WEBGL @381140 + @221900 + @203200.
- **Status:** reconstruction renders FBO/flare every frame regardless of scroll.
- **Build plan:** optional perf gating on hero/footer-rect visibility; visually subtle.

### B13. Background gradient/sky — NOT scroll-driven in production — **partial · LOW**
- **Trigger:** theme (light/dark) + smoothed pointer; **NO scroll term**.
- **Behavior:** gradient/caustics react to `resolvedTheme` and a smoothed pointer; no per-section sky transition tied to scroll.
- **Params:** sky colors `#ffead6 / #6196ff / #acffb9 / #2c4bd5 / #00000d / #00344C`; output/edge mix light{0.65,-0.16}/dark{0.95,-0.82}; pointer smoothing 0.1 / leave 0.05.
- **Source:** WEBGL @203700 + `sz` BackgroundGradient useFrame (theme+pointer only).
- **Status:** `BackgroundGradient.tsx` invented a scroll-driven `skyAmount(scrollFraction)` lerp that does NOT exist in production.
- **Build plan:** remove the scroll term (drive sky from theme + smoothed pointer only), or keep as a deliberate enhancement but flag it.

### B14. Scroll-snap — does NOT exist
- The page does **not** use CSS scroll-snap. Do not add it.

---

## C. Click / press / tap effects

### C1. Theme toggle cycle (click) — **partial · HIGH**
- **Trigger:** click / Enter / Space on `ASCIIThemeToggle` (header desktop + mobile menu).
- **Behavior:** cycles theme `light → dark → system` (wrap), persists `localStorage 'theme'`, enables fast scramble, bumps keyboard-hint counter.
- **Params:** order **`["light","dark","system"]`**; key `"theme"`; aria `Theme: ${mode}`; header labels `THEME[L]/THEME[D]/THEME[A]`, startDelayMs 300, scrambleColors:false.
- **Source:** CHROME `f` @~398900; `p=["light","dark","system"]` @~398770 (verified literal).
- **Status:** `ThemeModeProvider.tsx CYCLE = ["system","light","dark"]` — **WRONG**. `ThemeButton.onClick=cycle` and labels `THEME[L/D/A]` already correct.
- **Build plan:** change `CYCLE` to `["light","dark","system"]` (and any keyboard mapping). Keep key `'theme'`.

### C2. Keyboard theme shortcuts L / D / A — **missing · MED**
- **Trigger:** window `keydown` `l`/`d`/`a` (case-insensitive), not in form field, no meta/ctrl/alt, not repeat.
- **Behavior:** directly SETS mode (`l→light, d→dark, a→system`) + fast scramble.
- **Params:** guard `defaultPrevented||repeat||meta||ctrl||alt||isFormField` (INPUT/TEXTAREA/SELECT/contentEditable).
- **Source:** CHROME @~398800 (verified `"l"===…toLowerCase()`).
- **Status:** no global keydown listener.
- **Build plan:** add a global keydown listener (ThemeModeProvider or a shared `useKeyboardShortcuts`) with the editable-target guard; `l→setMode('light')`, `d→'dark'`, `a→'system'`.

### C3. Sound toggle (click) — **done · HIGH**
- **Trigger:** click / Enter / Space on `ASCIISoundToggle`.
- **Behavior:** toggles `soundEnabled`; ON shows spinner `SOUND[|/-\]` 130ms; OFF `SOUND[·]`; persists `localStorage 'sound'='on'/'off'`.
- **Params:** frames `["|","/","-","\\"]`; 130ms; off `·`; aria-pressed; aria-label playing/paused.
- **Source:** CHROME `g` @428214.
- **Status:** `SoundButton.tsx` matches (SPIN, 130ms, `·`, aria). (Omits the post-click fast-scramble — acceptable.)
- **Build plan:** none.

### C4. Keyboard sound shortcut S — **missing · MED**
- **Trigger:** window keydown `s` (case-insensitive), not form field, no meta/ctrl/alt, not repeat.
- **Behavior:** toggles `soundEnabled` (reads latest via ref).
- **Params:** key `s`; same guard.
- **Source:** CHROME ShellMediaProvider @~384300 (verified `"s"===t.key`).
- **Status:** `ShellMediaProvider.tsx` has no keydown listener.
- **Build plan:** add window keydown in ShellMediaProvider toggling sound on `key==='s'` with editable-target guard; read current value via ref to avoid stale closure.

### C5. Coords readout click → back to top — **missing · MED**
- **Trigger:** click the centered bottom coords span.
- **Behavior:** `scrollEnv.scrollToTop('smooth')` (Lenis `scrollTo(0,{force:true,immediate:false})`).
- **Params:** `scrollToTop('smooth')`; classes `cursor-pointer pointer-events-auto`.
- **Source:** CHROME @493767.
- **Status:** `Coords.tsx` is styled clickable but has **no onClick**.
- **Build plan:** add `onClick={() => scrollEnv.scrollToTop('smooth')}` to the coords span.

### C6. Keyboard scroll shortcuts T (top) / B (bottom) — **missing · MED**
- **Trigger:** window keydown `t`→top, `b`→bottom; ref latch prevents repeat-while-held; keyup clears.
- **Behavior:** `useScrollEdgeShortcuts({topKey:'t',bottomKey:'b',behavior:'smooth'})`: `t→scrollToEdge('top','smooth')`, `b→scrollToEdge('bottom','smooth')`. `scrollToEdge` top→0, bottom→`max(0, scrollHeight-clientHeight)`; Lenis `scrollTo(target,{force:true,immediate:behavior==='auto'})`.
- **Params:** topKey `t`, bottomKey `b`, behavior `smooth`; latch on keydown, cleared keyup; editable-target guard.
- **Source:** ORCH `useScrollEdgeShortcuts` @~3260; `scrollToEdge` @4265 (verified `scrollToEdge` + `"t"/"b"`).
- **Status:** no hook; `scrollEnv.scrollToTop/Bottom` exist but no `scrollToEdge`/keyboard.
- **Build plan:** add a `useScrollEdgeShortcuts` hook mounted once (LenisScroll or Shell): keydown `t && latch!=='t'→scrollToTop('smooth')`, `b→scrollToBottom('smooth')`, set latch; keyup clears.

### C7. Work / Contact nav buttons → scroll to section — **partial · HIGH**
- **Trigger:** click header `Work` / `Contact` (desktop + mobile menu).
- **Behavior:** `ti('#selected-work' | '#contact')`: if on `/` smooth Lenis `lenisScrollTo(anchor,{lerp:.1})`; else `sessionStorage['hq:pendingScrollAnchor']=anchor` then `navigate('/')` (scrolls after landing). Mobile also closes menu.
- **Params:** anchors `selected-work`/`contact`; lerp 0.1; restore after resize via `lenis.scrollTo(target,{lerp:0.1, force:true})`.
- **Source:** CHROME @491531/@491735 + `ti` @~488780 + WEBGL @403600 (pending-anchor restore).
- **Status:** `Header.scrollToSection` does `lenisScrollTo('#'+id,{lerp:0.1})` for the home case only; no off-home branch, no pending-anchor restore.
- **Build plan:** add off-home branch: `pathname!=='/' → sessionStorage['hq:pendingScrollAnchor']='#'+id; router.push('/')`; on home mount consume the key and scroll. Anchor IDs already match.

### C8. Custom Link click: route, or scroll-to-top if already on page — **partial · HIGH**
- **Trigger:** left-click (button 0, no meta/alt/ctrl/shift) on the custom transition Link (logo, "Home", internal project cards).
- **Behavior:** preventDefault; if `href===pathname → scrollEnv.lenisScrollTo(0,{lerp:.1})`; else `startNavigation(href)` (hole-wipe then push). Ignores modified/non-left clicks. Mobile Home closes menu.
- **Params:** `if(button===0 && !(meta||alt||ctrl||shift)){pd(); href===pathname ? lenisScrollTo(0,{lerp:.1}) : startNavigation(href)}`.
- **Source:** CHROME custom Link `o` @399668.
- **Status:** reconstruction uses plain `next/link` for logo (`Header.tsx`) and cards (`SelectedWork.tsx`) — no same-page scroll-to-0, no transition trigger.
- **Build plan:** build a `TransitionLink`: intercept left-click no-mods, preventDefault, `href===pathname ? lenisScrollTo(0,{lerp:.1}) : startNavigation(href)`. Swap in for logo + internal cards.

### C9. Project card click → FullscreenTransition hole-wipe + navigate — **missing · HIGH**
- **Trigger:** left-click internal work-card (custom Link). External (http/https) cards are plain `<a target=_blank>`.
- **Behavior:** `startNavigation(href)` sets targetHref + closes menu + resets heavyProgress. Orchestrator: idle → `{mode:'route', phase:'cover'}` → WebGL `MaskedDotsEffect` shrinks a dot-mask "hole" to cover screen → on cover-complete `router.push/replace(href)` → `phase 'wait' → 'reveal'` uncovers on new page.
- **Params:** `MaskedDotsEffect` defaults `pixelSize:32, feather:.5, aspect:1, holeRadius:2, progress:0, overlayColor Color(1,1,1)`. External card `<a target='_blank' rel='noopener noreferrer'>`.
- **Source:** `startNavigation` TRANS @1257; orchestrator `T` ORCH @13780; `MaskedDotsEffect` `g` ORCH @8206; cover→push @15977 (verified `uHoleRadius`).
- **Status:** `FullscreenTransitionProvider.navigate` is a stub (`router.push` only); no canvas overlay.
- **Build plan:** implement `startNavigation(href,opts)` storing targetHref; a canvas overlay using the dot-hole `MaskedDotsEffect` animates progress 0→1 "cover", then `router.push/replace(targetHref)`, then "reveal". Wire `TransitionLink` to it. External cards stay plain anchors (already correct).

### C10. Passcode masked-text click → unlock screen — **partial · HIGH**
- **Trigger:** click / Enter / Space on locked `■■■■■■` span (About paragraph).
- **Behavior:** `startNavigation(buildPasscodeUnlockHref('/2026', pathname))` → `/unlock/<scope>?return=<path>`.
- **Params:** `buildPasscodeUnlockHref(t,e)=` `/unlock/${encodeURIComponent(slice1(t)||'_')}?return=${encodeURIComponent(e??'/')}`; placeholder `■■■■■■`; CHAR_CLASS `inline-block min-w-[0.62em] text-center text-l1 tabular-nums select-text`.
- **Source:** WEBGL `c2` @387646; `buildPasscodeUnlockHref` TRANS @140871.
- **Status:** `ProtectedText.tsx` click does `router.push(buildUnlockHref(gate,pathname))` — href format matches.
- **Build plan:** switch `router.push` → FullscreenTransition `startNavigation` for the hole-wipe.

### C11. Passcode unlocked label → long-press / right-click RE-LOCK — **missing · LOW**
- **Trigger:** on REVEALED brand label: `pointerdown` starts a 500ms long-press timer OR `contextmenu` (right-click).
- **Behavior:** 500ms hold (pointerup/leave/cancel cancels) OR right-click → `confirm('Lock protected content again?…')` → `logoutPasscodeAccess({reload:true})` (clears cookie + reload).
- **Params:** `setTimeout(relock,500)`; `onContextMenu` preventDefault+relock; cursor-default select-none.
- **Source:** WEBGL `c2` unlocked branch @388579.
- **Status:** `ProtectedText.tsx` unlocked branch is just `<span>{revealed}</span>`.
- **Build plan:** in the unlocked branch add `onPointerDown=setTimeout(relock,500)`, `onPointerUp/Leave/Cancel=clearTimeout`, `onContextMenu=preventDefault+relock`; `relock = confirm(...) && logout` (POST `/api/passcode {action:'logout'}` then reload).

### C12. Passcode unlock screen → type, auto-submit, success/shake — **done · HIGH**
- **Trigger:** typing into a hidden focused input on `/unlock/[scope]`; reaching `slotCount` auto-submits; clicking screen refocuses.
- **Behavior:** clamp to 4; at len 4 submit (POST). WRONG → shake row `[0,-10,10,-8,8,-4,4,0]` over 0.5s easeInOut, clear+refocus. CORRECT → state 'success', after 600ms `router.refresh()` + `navigate(returnTo,{replace:true})`.
- **Params:** slotCount 4; shake `{x:[0,-10,10,-8,8,-4,4,0], duration:.5, ease:'easeInOut'}`; success 600ms; slot `boxShadow inset 0 0 0 4px var(--label-1|3)`; caret-blink.
- **Source:** TRANS `O` @142834.
- **Status:** `app/unlock/[scope]/page.tsx` matches (shake keyframes, 600ms, boxShadow, focus-on-click).
- **Build plan:** none.

### C13. Custom scrollbar drag (mousemove → scroll) — **missing · LOW** (drag)
- **Trigger:** mousedown on right-edge scrollbar thumb, then document mousemove (AbortController-scoped) until mouseup.
- **Behavior:** pointer Y delta from drag start maps to scroll offset.
- **Params:** mousedown record `startY=clientY, startScrollTop`; mousemove `deltaY=clientY-startY; trackPx = 188 - max(20, 188*clamp(clientH/totalH,0,1)); newScrollTop = startScrollTop + (validH/trackPx)*deltaY; lenisScrollTo(newScrollTop)`. Track-click jump `frac = (clamp((clientY-top)*(200/h),6,194)-6)/188; lenisScrollTo(frac*validH)`. userSelect disabled during drag; thumb lg-only, auto-hide.
- **Source:** CHROME @~478400–479700.
- **Status:** no custom scrollbar.
- **Build plan:** optional chrome (low priority). See C14 for the visual indicator.

### C14. Custom scroll-progress indicator (thumb + ring, auto-hide) — **missing · LOW**
- **Trigger:** scroll drives a right-side thumb + circular progress ring; appears on scroll, auto-hides ~3s after stop; draggable to seek.
- **Behavior/Params:** `r=clamp(scrollTop/(scrollHeight-clientHeight),0,1); percent=100*r`; `thumbH=max(20, 188*clamp(clientH/scrollH,0,1)); thumbTop=6 + r*(188-thumbH)`; ring `circumference=2π·12≈75.4; dashoffset=circ-(percent/100)*circ`; show breakpoint lg.
- **Source:** CHROME @476000–478400.
- **Status:** missing.
- **Build plan:** optional component subscribing to Lenis → percent → thumb (height/offset above) + ring dashoffset; drag seek via `lenisScrollTo(immediate)`; auto-hide ~3s.

### C15. Mobile hamburger menu toggle — **missing · HIGH**
- **Trigger:** click mobile (`lg:hidden`) hamburger in header.
- **Behavior:** toggles `menuOpen` (on open caches arrow-fullscreen-past-threshold). 3 bars morph to an X (`transition-all duration-[1200ms] ease-66`, rotate ±45 + width/opacity swaps, 150ms delays). Opens full-screen menu (Home/Work/Contact/Theme/Sound). Nav items close menu.
- **Params:** bar `h-0.5 absolute transition-all duration-[1200ms] ease-66`; open → rotate ±45deg, delay-150; menu link startDelayMs Home 300 / Work 400 / Contact 500; nav onClick closes.
- **Source:** CHROME header `R` @~493200.
- **Status:** no mobile menu in reconstruction.
- **Build plan:** build `MobileMenu` with `menuOpen` state (live in FullscreenTransition context since `setMenuOpen` lives there). Hamburger onClick toggles; 3 absolute bars `duration-[1200ms] ease-66` → rotate ±45 + width/opacity on open. Menu nav buttons call `ti()` then close.

### C16. BGM autoplay unlock on first gesture — **done · HIGH**
- **Trigger:** first document pointerdown after `soundEnabled` true but autoplay blocked.
- **Behavior:** when fonts+bgm ready && sound on, `audio.play().catch(()=>{})`; a passive one-shot `pointerdown` retries `play()` then removes itself. Sound off → pause. BGM `new Audio('/bgm.mp3')`, loop, volume 0.35, preload auto.
- **Params:** volume 0.35; loop true; key `'sound'` (on/off); listener once.
- **Source:** CHROME ShellMediaProvider @~384100.
- **Status:** `ShellMediaProvider.tsx` implements `play().catch → pointerdown+keydown {once:true}` retry; matches volume/loop/src/key.
- **Build plan:** none. (Source registers only pointerdown passive; the extra keydown retry is harmless/equivalent.)

### C17. Keyboard-hint reminder + reset (l/d/a/s/t/b) — **missing · LOW**
- **Trigger:** keydown of any key in `{l,d,a,s,t,b}` (not form field, no modifiers) resets the hint counter (hides overlay). Overlay appears when theme/sound changed via CLICK.
- **Behavior/Params:** overlay fade opacity 0→1 over 0.4s `cubic-bezier(.25,1,.5,1)`; text lists L/D/A/S/T/B shortcuts; counter increments on theme/sound UI change.
- **Source:** CHROME header `R` @488329.
- **Status:** missing.
- **Build plan:** optional polish — track counter; show top hint panel (0.4s fade); reset to 0 on any l/d/a/s/t/b keydown.

### C18. Contact email + social links — **done · LOW**
- **Trigger:** click contact mailto + social links.
- **Behavior:** plain anchor nav; `mailto:curiosity.wen@gmail.com`; socials open new tab `target=_blank rel=noopener noreferrer`.
- **Params:** Twitter/X `twitter.com/wenhaoqi`, Figma `figma.com/@wenhaoqi`, GitHub `github.com/wenhaoqiasd`.
- **Source:** CHROME @485912–486269.
- **Status:** `ContactFooter.tsx` has mailto + socials with `target=_blank rel=noopener noreferrer`.
- **Build plan:** none.

### C19. Clarification — no sticker grab / no globe drag — **done · LOW**
- The WebGL "sticker" is a DOM-synced image layer with HOVER halftone reveal (A7/B10), not physics; there is NO Matter.js/MouseConstraint anywhere. RotatingGlobe is pure SVG SMIL `animateTransform`. Do **not** build a sticker-grab or globe-drag.

---

## D. Hero/About scramble text reveal on viewport entry — **partial · LOW**
- **Trigger:** `ScrambleText` enters viewport: `useHasEnteredViewport({threshold:0.1})` (also gated by route-transition `allowScrambleLines`). Replays on re-entry.
- **Behavior:** letters decode from scrambled glyphs to final; total `= startDelayMs + (n-1)*letterDelayMs + 4*letterDelayMs`; shared 40ms interval ticker.
- **Params:** threshold 0.1; letterDelayMs 80 default but hero uses 10; startDelayMs 300; ticker 40ms; scrambleColors true.
- **Source:** CHROME @401400 + WEBGL @404000 (hero `startDelayMs:300, letterDelayMs:10`).
- **Status:** `ScrambleText.tsx` runs on mount (`run(startDelayMs)`), not on viewport entry, and uses a per-frame rAF model rather than the 40ms ticker.
- **Build plan:** gate behind `useHasEnteredViewport({threshold:0.1})` so it triggers/replays on scroll into view; keep timing (hero letterDelayMs 10, startDelayMs 300).

### D2. HyperSpaceStaggerText per-char reveal — **done · HIGH**
- **Trigger:** `play` flips true when the line's stage becomes active (Innovate seg0 reveal) or container enters viewport (`useHasEnteredViewport` threshold 0.35 for 'end').
- **Behavior/Params:** each char fades over 0.23s linear with `delay=clamp((i/(n-1))*spread*0.7 + rand()*spread*0.35, 0, spread)`, plus `groupDelayMs=100*lineIndex`. FNV-1a→mulberry32 seeded per text; separate 'out' table seeded `'\0out'`. `durationSec 0.23; staggerSpreadMs 290`.
- **Source:** WEBGL @392400 (`fr`) + @398700.
- **Status:** `HyperSpaceStaggerText.tsx` ports exactly.
- **Build plan:** none.

---

## Prioritized build order (missing + partial, HIGH-impact first)

**Tier 1 — HIGH impact (do first):**
1. **C1 Theme cycle order** (partial · trivial): `ThemeModeProvider.CYCLE` → `["light","dark","system"]`. One-line correctness fix.
2. **A3 Camera parallax** (partial): replace simplified `nx*0.8/0.06/lookAt(0,0,0)` with real `cK` math (strength 1.4, lag 0.18/0.05, rotate 0.12, Y 0.6×, `lookAt(rot.x,rot.y,0)`, gate width≥1024 + inside). Needs A1 first.
3. **A1 Global pointer `inside` + listeners** (partial): add pointerdown/pointerover, `inside` flag + blur/leave/visibility reset. Load-bearing for A3/A6/fluid gating.
4. **C9 Project-card hole-wipe transition** (missing): implement `startNavigation` + `MaskedDotsEffect` cover/reveal in FullscreenTransitionProvider. Unblocks C8/C10.
5. **C8 TransitionLink** (partial): same-page scroll-to-0 + transition trigger for logo + internal cards (uses C9).
6. **C7 Work/Contact off-home nav** (partial): add sessionStorage pending-anchor + `router.push('/')` + home-mount restore.
7. **C15 Mobile hamburger menu** (missing): menuOpen state + animated bars (duration-1200ms ease-66) + full-screen menu wiring `ti()`.
8. **B1 Glass section-anchored world-Y** (partial): replace `place()` with `scrollSyncedWorldYFromAnchorDocY` (factor 0.72/1) + `isSectionInViewport` + float wobble.
9. **B2 Glass scroll-scrubbed rotation** (missing): entry/after two-stage lerp + damp(6) + nested tilt groups with exact angle triples.
10. **B6 Warp uStripeReveal/iTime tied to Innovate rect** (partial): drive iTime/stripeReveal from the measured Innovate rect and publish to the arrow-fullscreen store.
11. **C10 Passcode click via startNavigation** (partial): swap `router.push` → `startNavigation` (uses C9).

**Tier 2 — MEDIUM impact:**
12. **A5 trail pixelSize 11→16** (done-but-1-fix): `MainCanvas.setPointerPixelSize(16)`.
13. **B4 Innovate text-color flip** (missing): arrow-fullscreen store + `useArrowFullscreenPastThreshold(0.5)` (uses B6).
14. **B7 Dot-grid `sI` opacity** (missing): compute shared `sI`, feed `DotGridOverlay.uOpacity`.
15. **B8 Camera-Z scroll dolly 24→32 + intro** (missing): uses `sI`.
16. **A6 Pointer-orbit `uLight`** (missing): port `ca()` for glass + warp glint follow.
17. **C2 Keyboard L/D/A** + **C4 keyboard S** + **C6 keyboard T/B** (missing): one shared `useKeyboardShortcuts` hook with editable-target guard; add `scrollEnv.scrollToEdge`.
18. **C5 Coords onClick → scrollToTop** (missing): one-line.
19. **B9 Signature draw via IntersectionObserver** (partial): gate `is-drawing` on `useHasEnteredViewport`.

**Tier 3 — LOW impact / optional polish:**
20. **D Hero/About scramble on viewport entry** (partial).
21. **B13 BackgroundGradient** — remove invented scroll term (or flag as enhancement).
22. **C11 Passcode long-press re-lock**, **C17 keyboard-hint overlay**, **C13/C14 custom scrollbar+ring**, **B12 FBO/flare scroll gating**, **A8 secondary post-FX stack** (trackMouse=0 → visually inert).

**Do NOT build:** B14 scroll-snap, B11 sticker scroll-wipe, C19 sticker-grab/globe-drag, A8-as-pointer-driven, warp-scale-as-pointer-proximity — none exist in production.
