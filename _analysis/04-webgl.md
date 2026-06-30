# haoqi.design — WebGL Background Reverse-Engineering

Reconstructed from minified production JS:
- `_capture/_next/static/chunks/7758f29a8aeb1c60.js` — **the main WebGL component file** (THREE = `sy`, @react-three/fiber = `sA`/`sC`, postprocessing lib = `cR`/`cD`, @react-three/postprocessing `<EffectComposer>` = `cM`). Almost ALL custom GLSL lives here.
- `_capture/_next/static/chunks/e553ef8ae208a000.js` — the `<Canvas>` wrapper(s) + a route-transition mask material.
- `_capture/_next/static/chunks/1098c2541054fc77.js` — three.js + the `postprocessing` library internals (incl. `BloomEffect` class — **bundled but NOT used in the scene**).

All GLSL was extracted **verbatim** as JS string literals from `vertexShader:"…"` / `fragmentShader:"…"` props, `ck(<frag>, <uniforms>)` factory calls (fluid passes), and Pass-subclass constructors (lens flare). Shader files written to `haoqi-design/src/components/canvas/shaders/`.

> NOTE on terminology: the brief assumed a pmndrs **BloomEffect**. It is bundled but the actual `<EffectComposer>` contains only two custom passes (LensFlarePass + FluidPushPass). The "glow" is produced by the **custom LensFlarePass** (its own bright-pass + star streaks), not pmndrs Bloom. See §4.

---

## 0. Shader program inventory (files written)

Shared fullscreen vertex (`cS` in source; also used as `prog4`/fluid/flare vertex):
- `fullscreen.vert.glsl` — `vUv = position.xy*0.5+0.5; gl_Position = vec4(position.xy,1.0,1.0)`

| # | Program (files) | Role | Drawn on |
|---|---|---|---|
| 1 | `dispersion.vert.glsl` + `dispersion.frag.glsl` | Refractive/dispersive **glass** material: per-channel IOR refraction of a scene FBO, chromatic aberration, 6-channel spectral OR 3-channel RGB path, Beer-Lambert/Hard-Light colored-glass tint, fresnel + specular, brightness/contrast/gamma | 3D GLTF logo models (`hello.gltf`, `cursor.glb`, `cnt.gltf`) on a dedicated layer |
| 2 | `warp-stripes.vert.glsl` + `warp-stripes.frag.glsl` | **Hyperspace "warp-speed" radial star streaks** (Shadertoy-style), scroll-revealed (blue→black transition), with fresnel/specular gloss | a merged-geometry GLTF model (`cursor.glb`) |
| 3 | `sticker-layer.vert.glsl` + `sticker-layer.frag.glsl` | **DOM-synced image sticker layer**: textured plane (`map`+`mapHover`), page-edge "curl" distortion, scroll reveal wipe, polarity invert (theme), **halftone dot hover-reveal** | fullscreen quad positioned by `uRect` (DOM element rect) |
| 4 | `dot-grid-overlay.frag.glsl` (+ `fullscreen.vert` style; src uses `vUv=uv` on a `planeGeometry [2,2]`) | **Dot-grid / halftone curtain** overlay (route/section transition), theme-colored | `<planeGeometry args={[2,2]}>` mesh, renderOrder 10 |
| 5a | `lensflare-streak.frag.glsl` | **LensFlarePass** bright-pass + 4/6/8-ray anamorphic star streaks (downsampled target) | post pass (fullscreen) |
| 5b | `lensflare-composite.frag.glsl` | LensFlarePass composite: `base + flare` | post pass (fullscreen) |
| 6 | `fluid-curl.frag.glsl` | Fluid sim: curl of velocity | post pass FBO |
| 6 | `fluid-vorticity.frag.glsl` | Fluid sim: vorticity confinement force + **pointer splat** | post pass FBO |
| 6 | `fluid-divergence.frag.glsl` | Fluid sim: divergence | post pass FBO |
| 6 | `fluid-clear.frag.glsl` | Fluid sim: clear pressure to 0 | post pass FBO |
| 6 | `fluid-pressure.frag.glsl` | Fluid sim: Jacobi pressure solve (iterated) | post pass FBO (ping-pong) |
| 6 | `fluid-gradient-subtract.frag.glsl` | Fluid sim: subtract pressure gradient (make divergence-free) | post pass FBO |
| 6 | `fluid-advection.frag.glsl` | Fluid sim: advect velocity + dissipation | post pass FBO |
| 6 | `fluid-display.frag.glsl` | **FluidPushPass display**: velocity-driven UV displacement of scene (`tDiffuse`), spectral chroma boost, + pointer "trail" dot overlay | post pass (fullscreen) |

So: **6 logical custom programs** (dispersion glass, warp-stripes, sticker layer, dot-grid overlay, lens-flare pass, fluid sim) comprising **18 GLSL files** (one shared vertex + 17 specific). All driven through THREE `ShaderMaterial` (no `RawShaderMaterial`).

---

## 1. Scene graph

Two separate R3F `<Canvas>` mounts:

### A. Main background Canvas (`7758` @385802)
```
<Canvas dpr={[1,2]}>            // no explicit gl/frameloop here → R3F defaults (frameloop "always")
  <cH/>                          // section-layout frame tracker (useFrame priority -1000)
  <PerspectiveCamera makeDefault position={[0,0,22]} />   // fov 60 (≥1024px) else 38
  <s1 overlayColors={["#0F1111","#FBFAF4"]} overlayPixelSize={4} />  // dot-grid overlay mesh
  <cu performancePolicy={{mode:"skip-fbo",drivenByOverlay:true,...}} ...>  // FBO/refraction provider
     <cz layers={C} targetRectMapRef={i} />        // (env / FBO host)
     <cK cameraRef={…} parallax… />                 // camera parallax controller (pointer-driven)
     <cp model="model/hello.gltf"  scale={19|22}  section="banner" tintEnabled />   // glass logo
     <cp model="model/cursor.glb"  scale={0.1}    section="banner" tintColor=[#009dff…#64c3ff] />
     <sV/>                                           // EffectComposer host (lens flare + fluid)
     <cp model="model/cnt.gltf"    scale={19}      section="footer" tintColor=[#FFFFFF…#64c3ff] />
     <ul section="banner" />                         // (banner-specific extra)
     {layers.map(l => <cw imageUrl hoverImageUrl targetRef layerKey … />)}  // image sticker layers
  </cu>
</Canvas>
```

- **Glass models** (`cp`): GLTF assets loaded via `useLoader(GLTFLoader, …)` (`cn`). Geometry is merged (`mergeBufferGeometries`, fn `ci`) and recentered (`cb`). Material = the **dispersion** ShaderMaterial. Placed on a dedicated **glass layer (10)** so they are excluded from the FBO render. Three models (hello text, cursor/star, cnt footer logo). `cursor.glb` is reused with the warp-stripes material in another path (`cx` component).
- **Sticker image layers** (`cw`): one per item in `t.layers` (a dynamic array of `{imageUrl, hoverImageUrl, targetRef, key}`). Each is a fullscreen quad whose `uRect` is computed from a DOM element's bounding rect (`getTargetRect`) so the image overlays a specific page element. Textures = the `/img/*` sticker PNGs (`map` base + `mapHover`). Hover triggers the halftone dot-reveal.
- **Dot-grid overlay** (`s1`): `<planeGeometry [2,2]>` fullscreen mesh, renderOrder 10, transparent. Theme-colored dot curtain used for section/route transitions.

### B. Route-transition Canvas (`e553` @5016)
```
<Canvas dpr={[1,2]} frameloop="demand"
  gl={{ alpha:true, antialias:false, premultipliedAlpha:true, depth:false,
        stencil:false, powerPreference:"high-performance", preserveDrawingBuffer:false }}
  className="z-30 fixed inset-0 pointer-events-none">
  {/* hole-mask wipe material: uColor, uFeather=0.8, uAspect, uHoleRadius; theme colors ["#191b1b","#efede7"] */}
</Canvas>
```
This overlay is a circular-hole reveal/wipe used during page transitions (separate from the background effects). `frameloop="demand"` → only renders when invalidated.

> The brief's "z-30 fixed inset-0 pointer-events auto" matches the wrapper div; the Canvas element itself is `pointer-events-none` and pointer events are captured by a sibling/parent layer that toggles `pointer-events`.

### Render targets / FBOs
1. **Dispersion scene FBO** (provider `cu`, `7758` @~316200): each frame (useFrame priority **-1**, throttled) it does:
   `renderer.setRenderTarget(fbo); renderer.clear(); camera.layers.mask = 1; renderer.render(scene, camera); camera.layers.mask = <restore>; renderer.setRenderTarget(prev)`.
   → renders **everything on layer 1** (the background, NOT the glass on layer 10) into `fbo`. `fbo.texture` is exposed as `envMapBase` and fed to each glass material's `uTexture`. The glass mesh then samples this texture and refracts it. A `"skip-fbo"` mode (config `cj`) skips the FBO render for perf when the glass is fully masked/offscreen.
2. **Fluid sim targets** (class `cO`/`FluidPushPass`): ping-pong `velocityRead/velocityWrite`, plus `curlTarget`, `vortTarget`, `divergenceTarget`, `pressureA/pressureB`. All created `RGBA HalfFloat`, `LinearFilter`. simResolution default 160.
3. **Lens flare target** (class `cT`/`LensFlarePass`): one downsampled `flareTarget` (`UnsignedByte`, no mips, scale 0.2–1, default 0.5).

---

## 2. Uniforms & defaults (verbatim from source)

### 1) dispersion (`dispersion.frag.glsl`) — uniforms object `Q` (`7758` @320162)
```
uTexture: sampler2D          = null (← scene FBO texture)
uIorR: float = 1.15          uIorY: float = 1.16          uIorG: float = 1.18
uIorC: float = 1.22          uIorB: float = 1.22          uIorP: float = 1.22
uRefractPower: float = 0.24  uChromaticAberration: float = 0.24
uSaturation: float = 1.0     uShininess: float = 40.0     uDiffuseness: float = 0.1
uFresnelPower: float = 6.0   uBrightness: float = 1.0     uContrast: float = 1.0
uGamma: float = 1.0          uSpecularStrength: float = 1.2   uFresnelStrength: float = 1.0
uFresnelSideDir: vec3 = (-1, 0.3, 1)
uTintColorA: vec4 = (1,1,1,1)   uTintColorB: vec4 = (1,1,1,1)
uTintLocalYRange: vec2 = (0,1)  uTintEnabled: float = 0.0   uTintMix: float = 0.8
uTintThicknessMinAlpha: float = 0.35   uTintThicknessMaxAlpha: float = 1.0
uDark: float = 0.0           (0 = Beer-Lambert, 1 = Hard-Light tint)
uLoop: int = 6               (refraction samples; mobile clamps to 2)
uSceneRefractionEnabled: float = 1.0    uRgbRefraction: float = 0.0  (set to 1 when uLoop≤3 = low-quality)
uLight: vec3 = (4, 9, 0.5)
uScreenResolutionPx: vec2 = (0,0) (← set to drawingbuffer px each frame)
```
Per-instance `uTintColorA/B`, `uTintLocalYRange`, tint enable/colors come from theme-aware config (`E.tintColorA/B`, see §7). `uLoop`/`uRgbRefraction` adapt to the perf tier.

### 2) warp-stripes (`warp-stripes.frag.glsl`) — uniforms (`7758` @335182)
```
iResolution: vec3 = (1,1,1)  iTime: float = 0   uScrollDuration: float = 2.0
uOpacity: float = 1.0
uAccentColor: vec3 = #009dff   uStripeColorA: vec3 = #009dff   uStripeColorB: vec3 = #64c3ff
uStripeReveal: float = 0.0     (0→1 scroll-driven transition)
uLight: vec3 = (4,9,0.5)  uShininess: 40  uDiffuseness: 0.1  uSpecularStrength: 1.2
uFresnelPower: 6  uFresnelStrength: 1  uFresnelSideDir: vec3 = (-1,0.3,1)
```

### 3) sticker-layer (`sticker-layer.frag.glsl`) — uniforms (`7758` @~347524, ShaderMaterial `b`)
```
map: sampler2D = null         mapHover: sampler2D = null
uRect: vec4 = (0,0,1,1)       (x,y,w,h in screen-UV; from DOM rect)
uCurlStrength: float = 0.0    (page-edge curl — animated ~0.06*velocity, NOT the fluid uCurlStrength)
uPolarityPositive: float = 0.0  (theme invert; mix(1-rgb, rgb, t))
uLayerOpacity: float = 1.0
uRevealProgress: float = 1.0  uRevealSoftness: float = 0.0  uRevealDirection: float = 1.0
uHoverRevealProgress: float = 0.0   uDotPixelSize: float = 18.0
uViewportPx: vec2 = (1,1)
```

### 4) dot-grid overlay (`dot-grid-overlay.frag.glsl`) — uniforms `c` (`7758` @~222900)
```
uColor: vec3 = (0,0,0)  (← theme color: dark "#0F1111" / light "#FBFAF4"; on main canvas overlayColors set to #0F1111/#FBFAF4, pixelSize 4)
uOpacity: float = 1.0   uPixelSize: float = overlayPixelSize (default 8; main canvas 4)
uRadiusScale: float = overlayRadiusScale (default 0.9)
uResolution: vec2 = (1,1)
```
Component defaults: `overlayColors=["#0F1111","#FBFAF4"]`, `overlayPixelSize=8`, `overlayRadiusScale=0.9`.

### 5) LensFlarePass (`lensflare-streak.frag.glsl` + `lensflare-composite.frag.glsl`) — class `cT` (`7758` @355458)
Constructor defaults: `flareDownsample=0.5, flareStride=2`. Runtime params (from a dev/Leva control with code defaults, `7758` @~374500):
```
starRays   = 6      (4 | 6 | 8)
intensity  = 0.7
threshold  = 0.99
streakScale= 8      (× max(1,width)/1920 × (mobile?2:1))
hotspotPower=32
gate       = 0.88
tailColor  = theme: light "#ffa300" / dark "#1600ff"
```
Streak shader uniforms: `tDiffuse, uResolution, uEnabled(=1), uIntensity, uThreshold, uStreakScale, uHotspotPower, uGate, uStarRays, uTailColor`. Composite: `tBase, tFlare`. (Note: the streak material strips `#include <colorspace_fragment>`.)

### 6) FluidPushPass (`fluid-*.glsl`) — class `cO` (`7758` @360488)
Constructor defaults:
```
strength (displacement)      = 0.3   → uDisplacementStrength (display)
radius (pointer splat)       = 1.5   → uSplatRadius = max(0.002*simW, 5e-4)
velocityScale                = 1     → uSplatForce  = max(3000*velScale, 0)
chromaticStrength            = 0.002 → uChromaticBoost = max(chroma/0.004, 0)
pressureIterations           = 4
curlStrength                 = 0     → uCurlStrength (vorticity)
velocityDissipation          = 3     → uDissipation (advection)
simResolution                = 160
```
Per-pass uniforms (constructed in `ck(...)` calls):
- vorticity: `uVelocity, uCurl, uTexelSize, uResolution, uPointer, uPointerDelta, uCurlStrength, uSplatRadius, uSplatForce`
- divergence/curl/gradient/advection: `uVelocity / uPressure / uDivergence / uProjectedVelocity, uTexelSize`, advection adds `uDissipation`
- display: `tDiffuse, uVelocity, uSimSize, uDisplacementStrength, uChromaticBoost, uEffectEnabled(=1)` + pointer-overlay uniforms (`uTrail[16], uTrailStrength[16], uTrailCount, uPointerColor(=#c0fe04), uPointerOpacity, uPointerDotRadius, uPointerPixelSize(=16), uResolution, uDevicePixelRatio`).

---

## 3. Postprocessing pipeline (the actual order)

Single `<EffectComposer ref multisampling={0} autoClear renderPriority={998} frameBufferType={THREE.UnsignedByteType}>` (`7758` @380807), with children = **two custom passes only**:

```
[implicit RenderPass]              // @react-three/postprocessing auto-adds a RenderPass for the scene
  → <primitive object={LensFlarePass cT} />     // bright-pass + star streaks, composited onto scene
  → <primitive object={FluidPushPass cO} />     // velocity-field UV displacement + pointer trail overlay
```
- **No pmndrs `BloomEffect`/`EffectPass`/`SelectiveBloom` is used.** (`BloomEffect` is in the bundled `postprocessing` lib but never instantiated by the app — verified: 0 `Bloom`/`EffectPass` JSX in app chunks.)
- `multisampling:0` (MSAA off), `frameBufferType` UnsignedByte (LDR), `renderPriority:998` (runs after scene useFrames).
- Which of the two passes writes to screen is toggled per-frame (see §5): when the fluid effect is active the fluid pass is `renderToScreen`, otherwise the flare pass is.

### FluidPushPass internal render order (`cO.render`, verified):
```
curl(velocityRead → curlTarget)
vorticity+splat(velocityRead, curlTarget → vortTarget)     // vortTarget becomes new velocity
divergence(vortTarget → divergenceTarget)
clear(→ pressureA = 0)
repeat pressureIterations (=4): pressure Jacobi(pressureA/B ↔, divergenceTarget)   // ping-pong
gradientSubtract(vortTarget, pressure → velocityWrite-ish)
advection(velocity, projectedVelocity, uDissipation → velocity)
swap velocityRead/velocityWrite
display(tDiffuse = composer input, uVelocity = velocity → screen)  // + pointer overlay
```

### LensFlarePass:
```
render scene/input → flareMaterial (bright-pass + 4/6/8 streaks) → flareTarget (downsampled)
compositeMaterial: out = base(input) + flare(flareTarget)
```

---

## 4. Animation / useFrame loops (pseudocode)

There are several `useFrame` callbacks (R3F priorities matter):

### (a) Section-layout tracker `cH` — priority **-1000**
```
useFrame(state => beginSectionLayoutFrame(state.internal.frames))
```

### (b) Dispersion FBO provider `cu` — priority **-1** (runs early)
```
useFrame(() => {
  mode = config.mode ?? "none"
  if (mode === "skip-fbo" && drivenByOverlay) updateSolidFlag(...)   // decide if glass is fully opaque/hidden
  if (glassHidden || !anySectionInViewport(sections)) { active=false; return }
  active = true
  if (frameCounter++ % frameSkip(perfTier, size) != 0) return       // throttle by perf tier
  prevRT = renderer.getRenderTarget(); prevAutoClear = renderer.autoClear
  renderer.setRenderTarget(fbo); renderer.clear()
  camera.layers.mask = 1; renderer.render(scene, camera)            // background only (layer 1)
  camera.layers.mask = restore
  renderer.setRenderTarget(prevRT); renderer.autoClear = prevAutoClear
})
// uTexture/uScreenResolutionPx are bound to fbo.texture / drawingbuffer size.
// uLoop = mobile ? min(loop,2) : loop ; uRgbRefraction = (uLoop <= 3) ? 1 : 0
```

### (c) Glass model `cp` — per-frame: scroll → rotation, uTime, tint. (Uniforms otherwise pushed in useLayoutEffect from config `B`/`E`.) Scroll sync via `scrollSyncFactor` (0.72) lerps model rotation between `beforeRotation`→`afterRotation`.

### (d) Warp-stripes `cx` — `iTime += dt`; `uStripeReveal` driven by scroll progress; model scale/spin driven by pointer proximity to a target rect (`restScale 0.1`, `scaleSmoothing 32`, `maxScale`, `scaleSpinDegrees 360`).

### (e) Camera parallax `cK` — pointer uv → camera offset/rotation (lerped by `parallaxLag`; `parallaxStrength`, `parallaxRotate`; different `leaveParallaxLag` when pointer leaves).

### (f) EffectComposer host `sV` (lens flare + fluid) — priority **0** (verified verbatim):
```
useFrame((state, dt) => {
  perfTier = getPerfTier()
  solid    = lerpSolidFlag(prevSolid, perfTier, solidEffectCfg)        // perf "solid" mode
  inView   = anySectionInViewport(flareSections)
  flareActive = !solid && inView
  if (!prevFlareActive && flareActive) lensFlare.resetFlareCadence()
  lensFlare.enabled = flareActive

  pointerOK = pointerInside && !reducedMotion && !solidMode
  if (pointerOK) {
    px = pointer.x * width * dpr ; py = pointer.y * height * dpr       // NDC → device px
    pointerDelta = (prevPx>=0) ? (px,py) - prevPxPy : (0,0)
    pointerPx = (px,py) ; prevPxPy = (px,py)
  } else {
    pointerDelta *= 0.9                                                // inertial decay
  }
  speedSq = pointerOK ? pointerDelta.lengthSq() : 0
  now = performance.now()
  if (speedSq > 1) lastMoveTime = now
  idle = (now - lastMoveTime) > 600ms                                  // 600ms idle → fluid off
  fluidEnabled    = !reducedMotion && !solidMode && !glassSolid && !idle
  overlayEnabled  = prevSolidFlag

  if (flareActive || !fluidEnabled-path) { lensFlare.renderToScreen=false; fluid.enabled=true;  fluid.renderToScreen=true }
  else                                   { lensFlare.renderToScreen=true;  fluid.enabled=false }

  fluid.setEffectEnabled(fluidEnabled)
  fluid.setPointerOverlayEnabled(overlayEnabled)
  fluid.setPointer(pointerPx)
  fluid.setPointerDelta(pointerDelta)
  fluid.updatePointer(pointerOK ? pointer : (-1,-1), pointerOK && overlayEnabled, dt)   // builds the 16-sample trail
})
```

---

## 5. Interaction mapping

- **Pointer source**: a shared `usePointer()` hook (`sB.usePointer`) exposes `{uv, insideRef}` — `uv` is normalized device coords (`-?`…), `insideRef` tracks hover-over-canvas. (uv ranges look like 0..1 / NDC; treat as fractional viewport coords; converted to pixels by ×size×dpr.)
- **Fluid pointer → splat**: `pointerPx = uv * (width,height) * dpr`; `pointerDelta = pointerPx - prevPointerPx`. The vorticity shader converts pointer to UV (`uPointer/uResolution`, aspect-corrected), Gaussian splat `exp(-dot(diff,diff)/uSplatRadius)`, adds `(pointerDelta/uResolution) * mask * uSplatForce` to velocity. Inertia: when not over canvas, `pointerDelta *= 0.9` each frame; idle >600 ms disables the whole sim. Pointer **trail**: `updatePointer` keeps a 16-entry ring of recent pointer cells with decaying `trailStrength` → rendered as a halftone dot trail in `fluid-display` (`uPointerColor = #c0fe04` brand lime).
- **Scroll → uniforms**:
  - `uStripeReveal` (warp-stripes) ramps 0→1 with scroll progress; `iTime` clamped to `uScrollDuration` (=2). Drives the blue→black hyperspace transition.
  - Glass models rotate from `beforeRotation`→`afterRotation` proportional to scroll (`scrollSyncFactor 0.72`).
  - `anySectionInViewport(...)` gates whether the flare/FBO run (only when banner/footer sections are visible — `cU=["banner","footer"]`).
- **Hover (sticker layers)**: hovering a DOM target ramps `uHoverRevealProgress` 0→1, expanding a halftone-dot reveal of `mapHover` over `map`; `uCurlStrength` animates with pointer speed (`~0.06*smoothedSpeed`) for a page-curl wobble.
- **Camera parallax**: pointer uv offsets/rotates the camera (lerped).

---

## 6. Canvas mount props (summary)

Main background Canvas (`7758` @385802):
```
<Canvas dpr={[1,2]}>   // gl options & frameloop left to R3F defaults → frameloop "always",
                       // antialias default true, alpha default true, but tonemapping handled in-shader
   PerspectiveCamera makeDefault position={[0,0,22]}, fov 60 (desktop) / 38 (mobile)
```
Route-transition Canvas (`e553` @5016): `dpr={[1,2]} frameloop="demand"`, `gl={{alpha:true, antialias:false, premultipliedAlpha:true, depth:false, stencil:false, powerPreference:"high-performance", preserveDrawingBuffer:false}}`, `className="z-30 fixed inset-0 pointer-events-none"`.

> Uncertainty: the main background Canvas's explicit `gl`/`camera`/`frameloop` props (if any beyond `dpr`) were not all found in one literal — the camera is the explicit `<PerspectiveCamera>` child (position [0,0,22]); other gl flags appear to use R3F defaults. Cross-check with the background agent's findings.

All shaders end with `#include <tonemapping_fragment>` + `#include <colorspace_fragment>` (except fluid/flare which only do colorspace), so tonemapping/colorspace happen per-material rather than via composer.

---

## 7. Theme reactivity (light/dark)

The effect **is** theme-reactive (`useThemeMode()` / `resolvedTheme` used throughout):
- **Dispersion glass tint**: `uTintColorA/B` and `uDark` come from theme. `uDark=1` selects Hard-Light tint, `uDark=0` Beer-Lambert. Tint colors derived from theme config `E` (`ch(...)` parses CSS colors). `tintEnabled` true on all three models. The brightness/contrast/gamma uniforms exist specifically to "counter light/dark inversion" (per source comments).
- **Sticker layers**: `uPolarityPositive` inverts RGB based on theme (`mix(1-rgb, rgb, t)`), so stickers flip for dark vs light.
- **Dot-grid overlay**: picks `#0F1111` (dark) vs `#FBFAF4` (light) — `resolvedTheme === "dark" ? colorA : colorB`.
- **Lens flare tail color**: `dark` → `#1600ff`, light → `#ffa300`.
- **Route-transition mask** (second canvas): `#191b1b` (dark) vs `#efede7` (light).
- **Fluid pointer trail color**: fixed brand lime `#c0fe04` (`cF`), not theme-dependent.

Brand palette constants found: accent `#009dff`/`#64c3ff` (warp + glass tint), lime `#c0fe04` (pointer), flare `#ffa300`/`#1600ff`.

---

## 8. Step-by-step plan to rebuild in clean R3F

1. **Project setup**: React 19 + `@react-three/fiber@9` + `three` + `postprocessing` + `@react-three/postprocessing` (for `<EffectComposer>`). No drei. Add a theme hook (`useThemeMode` → `resolvedTheme`) and a shared `usePointer()` hook returning `{uv (NDC), insideRef}`.
2. **Canvas**: mount `<Canvas dpr={[1,2]}>` full-screen (`fixed inset-0 z-30`), `<PerspectiveCamera makeDefault position={[0,0,22]} fov={isMobile?38:60} />`. Wrapper div toggles `pointer-events`.
3. **Layers convention**: background content on **layer 1**, glass models on **layer 10**.
4. **Dispersion glass component** (`cp`):
   - Load each GLTF (`hello.gltf`, `cursor.glb`, `cnt.gltf`) via `useLoader(GLTFLoader)`, merge + recenter geometry.
   - `ShaderMaterial` from `dispersion.vert.glsl`/`dispersion.frag.glsl` with uniforms object `Q` (defaults in §2). Put mesh on layer 10.
   - Provider renders the **scene FBO** (a `WebGLRenderTarget`, RGBA, size = drawingbuffer): each frame (priority -1) set RT, clear, `camera.layers.mask=1`, render, restore, and feed `fbo.texture → uTexture`, `drawingbuffer px → uScreenResolutionPx`. Set `uLoop`/`uRgbRefraction` per perf tier; tint colors + `uDark` from theme.
5. **Warp-stripes component** (`cx`): merged `cursor.glb` geometry + `warp-stripes` ShaderMaterial. Update `iTime`, set `iResolution`, drive `uStripeReveal` from scroll progress, scale/spin from pointer proximity.
6. **Sticker image layers** (`cw`): for each `{imageUrl, hoverImageUrl, targetRef}`, load both textures, a fullscreen quad with `sticker-layer` material; each frame compute `uRect` from `targetRef.getBoundingClientRect()` → screen-UV, set `uViewportPx`, animate `uHoverRevealProgress` (hover) and `uCurlStrength` (pointer speed), `uPolarityPositive` from theme, `uRevealProgress` from scroll.
7. **Dot-grid overlay** (`s1`): `<mesh renderOrder={10}><planeGeometry args={[2,2]} /><shaderMaterial frag=dot-grid-overlay /></mesh>`, theme color, `uPixelSize=4`, `uRadiusScale=0.9`, drive `uOpacity` for transitions. Vertex: `vUv=uv; gl_Position=vec4(position,1.0)`.
8. **FluidPushPass**: port class `cO` — build the 8 ping-pong targets + the `ck()` materials (fluid-*.glsl). Implement `render()` in the verified order (§3). Expose `setPointer/setPointerDelta/updatePointer/setEffectEnabled/setPointerOverlayEnabled` + the 16-sample trail. Constructor defaults in §2.6.
9. **LensFlarePass**: port class `cT` — downsampled flareTarget, `flareMaterial` (lensflare-streak.frag, strip colorspace include) + `compositeMaterial` (lensflare-composite.frag), shared `fullscreen.vert`. Params §2.5, theme tail color.
10. **Composer**: `<EffectComposer multisampling={0} renderPriority={998} frameBufferType={UnsignedByteType}><primitive object={lensFlarePass} /><primitive object={fluidPass} /></EffectComposer>`. Implement the per-frame toggling/gating in §4(f). **Do not add pmndrs Bloom.**
11. **Interaction**: wire `usePointer` → fluid splat (pixels, delta, 0.9 inertia, 600 ms idle cutoff), scroll → `uStripeReveal`/model rotation/`uRevealProgress`, hover → sticker reveal, pointer → camera parallax.
12. **Theme**: thread `resolvedTheme` into glass tint+`uDark`, sticker `uPolarityPositive`, dot-grid color, flare tail color.
13. **Perf tiers**: replicate the frame-skip throttle on the FBO pass, `uLoop` clamping on mobile, `skip-fbo` mode, and `prefers-reduced-motion` disabling the fluid effect.

---

## 9. Risks / uncertainties

1. **Perf-tier & "solid"/"skip-fbo" machinery** (`sT`, `sD`, `sI`, `sF`, `sR.*` configs, `anySectionInViewport`): these gate when the FBO renders, when fluid/flare are active, and `uLoop`. The exact thresholds/hysteresis (`opaqueThreshold`, `opaqueTolerance`, frame-skip counts) are partially in helper modules I did not fully expand — reconstruct functionally, not bit-exact.
2. **Exact main-Canvas `gl`/`frameloop`/tonemapping props**: only `dpr={[1,2]}` + the `<PerspectiveCamera>` child were found in one literal; other gl flags seem to be R3F defaults but weren't all confirmed in a single object (the explicit gl block belongs to the *route-transition* canvas). Tonemapping is done per-material via includes. Verify against the page chunk.
3. **GLTF assets & sticker image URLs are external** (`model/hello.gltf`, `model/cursor.glb`, `model/cnt.gltf`, `/img/*` stickers). Their geometry/UVs/textures determine final look (e.g. `modelLocalY` tint gradient depends on model bounds). The `t.layers` list (which DOM elements get sticker overlays, and their hover images) is built elsewhere and is data-driven — needs the page data to reproduce exactly.

---

## Appendix: file → source offset map (in `7758f29a8aeb1c60.js`)

| File | Source | Offset |
|---|---|---|
| dispersion.vert / .frag | `<shaderMaterial>` (glass), uniforms `Q` | vert 324165, frag 324633, Q 320162 |
| warp-stripes.vert / .frag | `<shaderMaterial>` (model cursor.glb), uniforms | vert 339477, frag 339841, uniforms 335182 |
| sticker-layer.vert / .frag | ShaderMaterial `b`, uniforms inline | vert 347600, frag 347706, uniforms @~347430 |
| dot-grid-overlay.frag | `<shaderMaterial>` planeGeometry [2,2], comp `s1` | frag 223720, comp @222796 |
| lensflare-streak.frag | class `cT` default flareFragmentShader | 375465 (default), class 355458 |
| lensflare-composite.frag | class `cT` compositeFragmentShader | 378841 |
| fluid-curl/vorticity/divergence/clear/pressure/gradient/advection.frag | `ck(...)` in class `cO` | 361370 / 361933 / 363612 / 364181 / 364258 / 364950 / 365605 |
| fluid-display.frag | `ck(\`…\`)` displayMaterial in `cO` | 366178 |
| fullscreen.vert | `cS` (shared) | 355360 |
| Canvas (main) | `sC.Canvas` | 385802 |
| Canvas (route transition) | `i.Canvas` (chunk e553) | 5016 |
| EffectComposer | `cM.EffectComposer` | 380807 |
