# 03 — Chrome / UI Interaction Logic (haoqi.design)

Reverse-engineered from minified production JS in `_capture/_next/static/chunks/`.
Next.js 16.1.6, React 19.2, Turbopack. Providers split across:
- `1ed7a178f7acd3df.js` — ThemeModeProvider, ShellMediaProvider, PointerProvider, Header (clock/pointer/toggles), useWeather, RotatingGlobe, WORK buttons
- `7758f29a8aeb1c60.js` — RouteTransitionController def, hero/headline scroll sections (HyperSpaceStaggerText), SVG signature draw, masked passcode label
- `d59f7a97fb1c563f.js` — FullscreenTransitionProvider, PasscodeAccessProvider + unlock screen, WORK_ITEMS, masked-char codec
- `e553ef8ae208a000.js` — Lenis (`scrollEnv`, ReactLenis config), Fullscreen transition WebGL orchestrator + mask shader
- `1098c2541054fc77.js` — vendor (three.js, motion, etc.)

> All offsets below are byte offsets in the named file (from `grep -bo` / `dd`).

---

## 1. Theme system (ThemeModeProvider)
File `1ed7a178f7acd3df.js` ~381700–382300 (provider), toggle module ~426700–428140.

- **localStorage key**: `"theme"`. Allowed values: `"light" | "dark" | "system"`. Default `defaultTheme="system"`.
- **Read on mount** (after a `mounted` flag so SSR-safe): `localStorage.getItem("theme")`; only applied if in `["light","dark","system"]`.
- **Write + apply** effect (runs on theme change):
  ```js
  localStorage.setItem("theme", n);
  let resolve = () => n === "system"
      ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
      : n;
  let e = resolve();
  let html = document.documentElement;
  html.classList.remove("light","dark");
  html.classList.add(e);            // .dark / .light on <html>
  if (n === "system") {             // live-react to OS change
    let mq = window.matchMedia("(prefers-color-scheme: dark)");
    let onChange = () => { let e = resolve(); html.classList.remove("light","dark"); html.classList.add(e); };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }
  ```
- Context value: `{ theme, setTheme, resolvedTheme }` (`resolvedTheme` is the concrete `"light"|"dark"`).
- **NOTE — no `color-scheme` CSS property is set in JS.** The `prefers-color-scheme` / `color-scheme` string hits at offsets 382042/382050 are exactly the two `matchMedia` query strings above; there is **no `style.colorScheme = ...`** write. (If `color-scheme` is set anywhere it's in CSS, not this provider.)

### Theme toggle (ASCIIThemeToggle), cycle order + labels
Module `1ed7a178f7acd3df.js` 426700–428140.
- Cycle array: `p = ["light","dark","system"]`.
- Click handler: `w = () => { let t = p.indexOf(g); setTheme(p[(t+1)%p.length]); }` → **light → dark → system → light**.
- Keyboard shortcuts (global keydown, ignored in inputs/with modifiers): `l`→light, `d`→dark, `a`→system.
- Label letters: component default props `{light:"1", dark:"2", system:"3"}`, but the Header overrides them:
  `light:"THEME[L]", dark:"THEME[D]", system:"THEME[A]"`.
  So **L = light, D = dark, A = system (auto)**. Displayed label = `light?THEME[L] : dark?THEME[D] : THEME[A]`.
- `aria-label = `Theme: ${theme}``. role=button, tabIndex 0. Text rendered through a scramble component (`d.default`, `startDelayMs` 600 / 100 after interaction; `scrambleColors` toggled).

---

## 2. Sound (ShellMediaProvider)
File `1ed7a178f7acd3df.js` ~383100–386300 (provider id 23525). Toggle glyph at 429480.

- **localStorage key**: `"sound"`, values `"on" | "off"`. `setSoundEnabled(v) => { setState(v); localStorage.setItem("sound", v?"on":"off"); }`. Default state `true` (on), but only auto-plays after gesture (see below). Read on mount: `"off"→false`, `"on"→true`.
- **Audio element creation** (effect, after `mounted`):
  ```js
  let i = new Audio;
  i.preload = "auto";
  i.loop   = true;
  i.volume = 0.35;                  // confirmed 0.35
  i.src    = `${origin}/bgm.mp3`;   // origin = window.location.origin.split("#")[0]
  ```
  Listeners `canplaythrough` / `loadeddata` (ready when `readyState >= HAVE_FUTURE_DATA`) / `error`. 45 s load timeout (`45e3`) → warns "BGM load timed out". Exposes `bgmAssetReady`. Cleanup pauses + removes src + reloads.
- **Gesture unlock / autoplay**: when `fontsLoaded && soundEnabled && bgmAssetReady`, calls `audio.play().catch(()=>{})`; also registers a one-shot `document.addEventListener("pointerdown", …, {passive:true})` that retries `play()` then removes itself (browser autoplay-policy unlock). If `soundEnabled` false → `pause()`.
- **Keyboard**: global `keydown` `s` (no modifiers, not in inputs) toggles sound.
- Also loads 3 **fonts** via FontFace in this provider (TikTokSans.ttf `tiktok`, GeistMono[wght].ttf `mono`, DepartureMono-Regular.otf `tronica-mono`) and exposes `fontsAssetReady` / `fontsLoaded`. `fontsLoaded = fontsAssetReady && bgmAssetReady`.
- Context: `{ fontsAssetReady, bgmAssetReady, fontsLoaded, soundEnabled, setSoundEnabled }`.

### SOUND glyph animation (ASCIISoundToggle)
`1ed7a178f7acd3df.js` 429480.
- Cycle chars: `y = ["|","/","-","\\"]`.
- `setInterval` advancing `(t+1) % y.length` every **130 ms**, only while `soundEnabled`; when off, index reset to 0 and glyph shown is `"·"` (middot, `\xb7`).
- Rendered text: on → `SOUND[${y[i]}]` (e.g. `SOUND[|]`); off → `SOUND[·]`. (`letterDelayMs:80`.)
- `aria-label`: on → `"Sound playing, click to pause"`, off → `"Sound paused, click to play"`; `aria-pressed = soundEnabled`. Enter/Space also toggle.

---

## 3. Clock + weather
File `1ed7a178f7acd3df.js`. Clock state 490089–490330; render 493400–493700. Weather module id 50620 at ~471000.

- **Time state** (`to`), default `"--:--"`:
  ```js
  let tick = () => {
    let d = new Date();
    let h = d.getHours().toString().padStart(2,"0");
    let m = d.getMinutes().toString().padStart(2,"0");
    setTime(`${h}:${m}`);
  };
  tick(); let id = setInterval(tick, 6e4);   // 60 000 ms
  ```
  Local device time, 24-hour, HH:MM. (No seconds.)
- **Render strings**:
  - Desktop: `` `GMT+8 CN ${to}${tu?.now?.temp!=null ? ` ${tu.now.temp}\xb0C` : ""}` `` → e.g. `GMT+8 CN 14:32 27°C`.
  - Mobile (`lg:hidden`): `` `${to}${temp?` ${temp}\xb0C`:""}` `` (no `GMT+8 CN`).
  - `\xb0C` = `°C`. The `GMT+8` and `CN` are **hardcoded literals** (not derived from `Intl`/tz).
- **Temperature = fetched from an API** (NOT hardcoded, NOT geolocation):
  ```js
  let ev = async () => {
    try { return (await axios("https://devapi.qweather.com/v7/weather/now?location=101020100&key=c6e1eaf8bbac4c9f91b50e630e9ad750")).data; }
    catch { return; }
  };
  function useWeather(){ let [w,set]=useState(); useEffect(()=>{ ev().then(set); },[]); return w; }   // one-shot, no interval
  ```
  - Provider: **QWeather** (`devapi.qweather.com/v7/weather/now`).
  - `location=101020100` = **Beijing** (QWeather city code).
  - **API key `c6e1eaf8bbac4c9f91b50e630e9ad750` is present in plaintext in the bundle** (flag: leaked client-side key).
  - Temp read as `tu.now.temp` (QWeather `now.temp`, integer °C). Fetched **once on mount**, no polling.
  - Uses axios (bundled), `eb`/`ev` are the minified axios + fetch wrapper.

---

## 4. Pointer coords (PointerProvider)
File `1ed7a178f7acd3df.js` ~379780–381300 (provider id ~90975); header consumption 490170–490230.

- Internal store is a normalized UV `THREE.Vector2(0.5, 0.5)` (default center). External snapshot `{x,y,inside}`.
- **Computation** (pointermove / pointerdown / pointerover, capture+passive):
  ```js
  let w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight);
  emit({ x: e.clientX / w, y: 1 - e.clientY / h, inside: true });   // UV; y flipped
  ```
  On `blur` / `mouseleave` / `visibilitychange` → reset `{x:.5, y:.5, inside:false}`.
- **Throttling**: coalesced to one `requestAnimationFrame` per frame (only schedules rAF if none pending; skips emit if x/y/inside unchanged). Uses `useSyncExternalStore`.
- **Header display** (`W = usePointerPosition()`, `{width:q, height:G} = useWindowSize()`):
  ```js
  let tr = Math.round(W.x * q);          // = round(clientX)
  let ts = Math.round((1 - W.y) * G);    // (1 - (1 - clientY/h)) * h = clientY  => round(clientY)
  let tn = tr.toString().padStart(4,"0");
  let ta = ts.toString().padStart(4,"0");
  // text: `${tn} X ${ta} Y`   e.g. "0742 X 0413 Y"
  ```
  So the readout is **actual pixel X/Y**, zero-padded to 4 digits, label `NNNN X NNNN Y`.
- **"0001 X 0001 Y" default**: before any pointer move, UV=(.5,.5) and `useWindowSize` SSR/initial width/height are 0 → product 0 → `"0000"`; the visible `0001` is the scramble/letter-reveal initial frame of the text-scramble component (text starts unscrambled-padded). The literal "0001" is not a constant in code — it is the rendered min/scramble state. (Flag: exact "0001" seed is from the scramble component, not a hardcoded coordinate.)
- The coords text is also a clickable control: `onClick = scrollEnv.scrollToTop("smooth")`.

---

## 5. Loading / intro sequence
Orchestrator in `e553ef8ae208a000.js` (id 34841, fn `T()` ~14200). State lives in FullscreenTransitionProvider (see §9). Reveal text in `7758f29a8aeb1c60.js`.

### What the progress bar measures
`heavyLoadProgress` (0–100) is a provider state set by the WebGL/heavy loader. The displayed entry bar combines THREE assets, each weighted `y = 100/3 ≈ 33.33`:
```js
let y = 100/3;
let U = clamp(heavyLoadProgress, 0, 100);
let k = entryLoading.enabled
    ? clamp((fontsAssetReady ? y : 0) + (bgmAssetReady ? y : 0) + (U/100)*y, 0, 100)
    : U;
```
→ **bar % = fonts-ready (⅓) + bgm-ready (⅓) + heavy-3D-load-progress (⅓)**. So 0→100 gates on fonts + BGM + 3D scene load.

### Reveal trigger
- The provider flag **`allowScrambleLines`** (`setAllowScrambleLines`) gates the intro text reveal; it's flipped on once the entry transition reaches its reveal phase. The transition state machine: `transition = { mode:"entry"|"route"|"idle", phase:"wait"|"reveal"|"cover" }`. Entry: `wait` (loading) → `reveal` (hole opens, scramble begins) → idle.
- Hero text components receive `play`/`reveal` booleans; each `<span>` starts at `opacity:0` and animates in.

### Per-element stagger animation — `HyperSpaceStaggerText` (`7758f29a8aeb1c60.js`, displayName set)
Library = **CSS keyframes** (NOT motion/framer for this one). Mechanism:
```js
// params: durationSec=0.23, staggerSpreadMs=290, groupDelayMs (per line = 100*lineIndex)
// per-char delay precomputed by FNV-1a hash (0x811c9dc5 / 0x1000193) seeded RNG:
//   delay_i = (i/(n-1))*spread*0.7 + rand()*spread*0.35   (ms), separate "in" and "out" tables
<span class="hsst-char" style={{
  opacity: play?0:1,
  animationName: play ? "hsstFadeIn" : "hsstFadeOut",
  animationDuration: "0.23s",
  animationDelay: `${(delay_i + groupDelayMs)/1000}s`,
  animationTimingFunction: "linear",
  animationFillMode: "forwards",
}}>{char}</span>
```
So each character fades in over 0.23 s, linear, with a pseudo-random + positional delay (≈0–290 ms spread), and each line group is offset by `100*lineIndex` ms. (The header chrome text uses a *different* scramble component `d.default` with `startDelayMs`/`letterDelayMs:40`.)

### Order
header (startDelayMs 300, letterDelayMs 40) → hero words (segment 0) → mid headlines → end words; sections driven by scroll, see content below.

### Hero / headline content (scroll-scrubbed, `7758f29a8aeb1c60.js` ~`fd`/`fh`/`fp`/`fm`/`fg`)
Section wrapper is `8 * viewportHeight` tall with a sticky 12×6 grid; `useLenisScrollTop()` maps scroll into segments 0–7 / stages:
- stage `seg0-primary`: lines `["Innovate","with","purpose"]`
- stage `seg0-secondary`: `["Innovate","with a","human touch"]`
- stage `seg1`: ring-progress SVG + 4 medium copy blocks: "Building tomorrow's / digital products.", "Independent by / design & engineering.", "Clarity first. / Delight second.", "Ship in small loops. / Aim for long arcs."
- stage `end`: `["FUTURE-FIRST","ALWAYS"]`
All rendered via `HyperSpaceStaggerText` (`play` tied to in-view via `useHasEnteredViewport({threshold:.35})`). Big text `text-[6.8svw]`, `fontVariationSettings:'"wdth" 120'`.

### SVG signature `.is-drawing` (two instances — `7758f29a8aeb1c60.js` 400400 and `fy`/`fA` ~)
Trigger: `useHasEnteredViewport({ once:false, threshold:0.15, rootMargin:"0px 0px -8% 0px" })` AND a ready flag → adds class `is-drawing`.
Per-path setup in `useLayoutEffect`:
```js
let t = 0.5;                                   // initial --path-delay = 0.5s
for (let path of paths) {
  let L = path.getTotalLength();
  let dur = L / 720;                           // seconds  (--path-dur)
  path.style.setProperty("--path-len", L);
  path.style.setProperty("--path-dur", `${dur}s`);
  path.style.setProperty("--path-delay", `${t}s`);
  path.style.strokeDasharray  = L;
  path.style.strokeDashoffset = L;
  t += dur + 0.03;                             // sequential, +30ms gap between paths
}
```
CSS (injected `<style>`):
```css
.svg-sign__path { opacity:0; fill:none; stroke-linecap:butt; }
.svg-sign.is-drawing .svg-sign__path {
  animation:
    svg-sign-show 0s linear var(--path-delay) forwards,
    svg-sign-draw var(--path-dur) cubic-bezier(0.65,0,0.35,1) var(--path-delay) forwards;
}
@keyframes svg-sign-draw { to { stroke-dashoffset:0; } }
@keyframes svg-sign-show { to { opacity:1; } }
@media (prefers-reduced-motion: reduce){ .svg-sign.is-drawing .svg-sign__path{ animation:none; stroke-dashoffset:0; opacity:1; } }
```
- First sign: `viewBox "0 0 320 154"`, stroke `#C0FE04` (lime). Second (`fA`): 4 paths (sorted by `order`), strokeWidths 4/4/4/5, also `#C0FE04`, same trigger/CSS family.

---

## 6. Lenis (smooth scroll)
File `e553ef8ae208a000.js` (~17700–19500). Library = `lenis` + `lenis/react` (`ReactLenis`). `scrollEnv` is an exported singleton (id 29680).

- **Config**:
  ```jsx
  <ReactLenis ref={…} options={{ lerp:0.1, smoothWheel:true, syncTouch:true, anchors:true, autoRaf:false }}
      className="w-full h-full overflow-y-auto overscroll-contain no-scrollbar">
  ```
  - `lerp:0.1` (no explicit `duration`/custom `easing` set → Lenis lerp mode; default easing).
  - `smoothWheel:true`, `syncTouch:true`, `anchors:true`, **`autoRaf:false`** (RAF driven manually).
  - Orientation: default **vertical** (not overridden).
- **RAF**: `useEffect(() => j(t => lenis.raf(t)))` — a shared rAF bus (`bindLenisScrollBus`) drives `lenis.raf(t)`; `scrollEnv.setLenisInstance(lenis)`.
- **Scroll container**: the `ReactLenis` wrapper element (`overflow-y-auto`), registered via `scrollEnv.setContainerEl(ref.wrapper)`. On route change: `history.scrollRestoration="manual"`, resets container/window scroll to top (double rAF).
- **`scrollEnv` API**: `scrollTo(target, behavior)`, `scrollToEdge("top"|"bottom", behavior)`, `scrollToTop("smooth")`, `scrollToBottom`, `lenisScrollTo(target, opts)`, `getContainerEl`, `getScrollTopPx`, `getViewportHeightPx`, `useScrollEdgeShortcuts`, `useContainerEl`, `useLenisScrollTop`.
- **Work / Contact buttons** (`1ed7a178f7acd3df.js` 491450–491800; targets `SELECTED_WORK_SECTION_ID="selected-work"`, `CONTACT_SECTION_ID="contact"`):
  ```js
  let ti = (hash) => {
    closeMenu();
    if (location.pathname === "/") scrollEnv.lenisScrollTo(hash, { lerp:0.1 });   // hash e.g. "#selected-work"
    else { sessionStorage.setItem(E, hash); router.push("/"); }                  // navigate home, then scroll
  };
  // Work    button: onClick = () => ti(`#${SELECTED_WORK_SECTION_ID}`)  -> "#selected-work"
  // Contact button: onClick = () => ti(`#${CONTACT_SECTION_ID}`)        -> "#contact"
  ```
  Contact section is `<footer id="contact">` (`1ed7a178f7acd3df.js` ~483906). The coords text also calls `scrollEnv.scrollToTop("smooth")` / `scrollEnv.scrollEnv.scrollToTop` for back-to-top.

---

## 7. Zustand stores
**No Zustand store was found backing these chrome features.** The "stores" are React Context providers + `useSyncExternalStore`, not Zustand `create()`. (`zustand` may be bundled and used elsewhere, but theme/sound/pointer/passcode/transition all use Context.) Flag: assumption of Zustand for these is incorrect — state slices are:
- **ThemeMode context**: `{ theme, setTheme, resolvedTheme }` (+ localStorage `theme`).
- **ShellMedia context**: `{ fontsAssetReady, bgmAssetReady, fontsLoaded, soundEnabled, setSoundEnabled }` (+ localStorage `sound`, audio ref).
- **Pointer context / external store**: snapshot `{ x, y, inside }` + `THREE.Vector2 uv`, `subscribe/getSnapshot`.
- **PasscodeAccess external store**: `{ snapshot:{[path]:bool}, listeners, refresh() }` via `useSyncExternalStore` (server-fetched, see §10).
- **FullscreenTransition context** (the closest to a "store"): `{ menuOpen, setMenuOpen, targetHref, navigationReplace, startNavigation, clearNavigation, readyToLoadHeavy, setReadyToLoadHeavy, heavyLoadProgress, setHeavyLoadProgress, allowScrambleLines, setAllowScrambleLines }`.

---

## 8. Globe / IconMark (bottom-right) — `RotatingGlobe`
File `1ed7a178f7acd3df.js` id 54262, ~472000–473050. Rendered in header footer row (`<RotatingGlobe className="hidden lg:block p-2 shrink-0"/>`), and a `useHomeLoadingGate`/`useWindowSize` variant.

- It's a small **SVG wireframe globe** (ellipse `rx:22 ry:11` + a horizontal `M2 12H46` path + meridian `crossPath`).
- "Rotation" is faked with **SVG SMIL** `<animateTransform>` (no JS/RAF): 6 meridian copies, each:
  ```xml
  <animateTransform attributeName="transform" type="scale"
     dur="2600ms" repeatCount="indefinite"
     values="1 1;-1 1" keyTimes="0;1" calcMode="spline"
     keySplines="0.42 0 0.58 1" begin="-${2600*i/6}ms"/>
  ```
  i.e. 6 lines flip horizontal scale `1→-1` over 2.6 s, evenly phase-offset, giving a spinning-globe illusion. Stroke uses `rgba(255,255,255,0.1)` guide + currentColor lines. Size: `n = width<1024 ? 16 : 56`.
- Static (non-animated) fallback path used when not ready/home.

---

## 9. FullscreenTransitionProvider (page transition)
Provider in `d59f7a97fb1c563f.js` (id 73475, offset 0–1500). Orchestrator + WebGL mask in `e553ef8ae208a000.js` (id 34841, `T()` ~14200, mask material `p()` ~5000).

- **Provider state** (see §7 list). Key actions:
  - `startNavigation(href, {replace})`: `setReadyToLoadHeavy(false); setHeavyLoadProgress(0); setTarget({href, replace})`. Sets `targetHref` → kicks the transition.
  - `clearNavigation()`: `setTarget(null)`.
- **On project-link navigation**: setting `targetHref` while `transition.mode==="idle"` transitions to `{mode:"route", phase:"cover"}`:
  ```js
  if (targetHref && mode === "idle") {
    routeFromPath = pathname; coverDone = false;
    dispatch({ type:"transition", transition:{ mode:"route", phase:"cover" } });
  }
  ```
  The **effect = a WebGL full-screen mask that closes/opens a circular hole** (R3F `<Canvas dpr=[1,2] frameloop="demand">`, shader uniforms `uColor, uFeather:0.8, uAspect, uHoleRadius, uProgress`). Colors `["#191b1b" (dark), "#efede7" (light)]` chosen by `resolvedTheme`. `uHoleRadius` lerps `b→0` (b = diagonal cover radius from aspect) as `uProgress` 0→1: the hole shrinks to cover the screen ("cover" phase), the heavy route loads (gated by `readyToLoadHeavy`/`heavyLoadProgress`), then reopens ("reveal"). After cover completes, `router.push/replace(targetHref)`.
- It also owns `menuOpen` (mobile menu) and `allowScrambleLines` (the intro text gate).

---

## 10. PasscodeAccess
Provider + unlock UI in `d59f7a97fb1c563f.js` (id 58156 / 28116). Masked label component in `7758f29a8aeb1c60.js` (`c2`, ~388900). WORK_ITEMS at d59f 138000+.

- **The `/2026` gate**: WORK_ITEMS contains one `passcodeProtected:true` item with `href:"/2026"` (the TikTok project, `imageUrl:"/work/tt01.png"`, year "2022-2026"). `initialAccess = {"/2026": false}` until unlocked. `slotCount: 4` (a **4-character** code).
- **Masked ■ text**: the locked work-item name renders `f() === "■■■■■■"` (6 block chars). The reveal label is obfuscated in the bundle (NOT the secret — just the *name*):
  ```js
  let d = [85,106,108,85,112,108];
  function revealBrandLabel(){ let t=""; for(i) t += String.fromCharCode(d[i]-1); return t; }  // = "TikTok"
  function revealBrandLabelLength(){ return d.length; }   // 6
  function passcodeLockedPlaceholderText(){ return "■■■■■■"; }
  ```
  So once unlocked the name flips from `■■■■■■` to **"TikTok"**. Masked label component `c2`: if not allowed → clickable `■■■■■■` span, `aria-label:"Protected — enter passcode to reveal"`, `onClick = startNavigation(buildPasscodeUnlockHref("/2026","/"))` (routes to unlock screen). When allowed → reveals "TikTok"; also offers a relock (`window.confirm` → `logoutPasscodeAccess({reload:true})`).
- **Where validation lives = SERVER (API route). The plaintext passcode / its hash is NOT in the bundle.**
  ```js
  // GET access snapshot:
  async function V(){ let r = await fetch("/api/passcode",{cache:"no-store"}); return r.ok ? r.json() : emptyState(); }
  // submit a code:
  function D(t){ return fetch("/api/passcode",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(t)}); }
  let submitPasscodeUnlock = (scope, code) => D({ scope, code });   // POST {scope:"/2026", code:"XXXX"}
  let logout = () => D({ action:"logout" });
  ```
  Access state is an external store synced across tabs via `CustomEvent("passcode-access-changed")` + `useSyncExternalStore`; `refresh()` re-GETs `/api/passcode`. Server presumably sets an httpOnly cookie / session; the client only ever sees `{ "/2026": true|false }`.
- **Unlock screen** (`PasscodeUnlockScreen`, route `/unlock/<scope>?return=<path>`): hidden text `<input maxLength=4>`; renders 4 pill slots (filled char or blinking caret `caret-blink`). When typed length === 4 → POST; on **fail**: shake `animate x:[0,-10,10,-8,8,-4,4,0]` (motion, `duration:.5 easeInOut`), clears input; on **success**: shows "Access granted", waits 600 ms, `router.refresh()` + `startNavigation(returnTo,{replace:true})`. `buildPasscodeUnlockHref(scope,returnTo) = `/unlock/${encodeURIComponent(scopeNoSlash||"_")}?return=${encodeURIComponent(returnTo)}``. `sanitizePasscodeReturnTo` rejects off-site/`//` returns.

---

## Could NOT determine / flags
- **`color-scheme` CSS property**: not set in JS (only the two `matchMedia` query strings exist). May be in CSS only.
- **"0001 X 0001 Y" literal**: not a hardcoded coord — it's the scramble component's initial/padded render with UV(.5,.5)×0-size → "0000"; the exact "0001" comes from the text-scramble seed, not a constant.
- **Zustand**: not used for these chrome features (all React Context + `useSyncExternalStore`). If a Zustand store exists it's for other (project-page) state — not found in the chrome path.
- **Passcode secret/hash**: deliberately server-side (`/api/passcode`). Plaintext is NOT recoverable from the client bundle. Only the *display name* "TikTok" is decodable.
- **QWeather API key is leaked in plaintext** in the bundle: `c6e1eaf8bbac4c9f91b50e630e9ad750` (location 101020100 = Beijing). Temp is fetched once (no polling). When rebuilding, proxy this server-side.
- **Lenis `duration`/custom easing**: none set — uses `lerp:0.1` mode with library defaults.
