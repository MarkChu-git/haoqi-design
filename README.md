# haoqi.design — source reconstruction

Reconstruction of the deployed personal site **https://haoqi.design/** from its production
build (the original Next.js source is not published). Packaged from the public reconstruction
at [CaliBG/haoqi-design](https://github.com/CaliBG/haoqi-design), which reverse-engineers the
live site's HTML/JS/CSS/assets into a clean, runnable project.

**Git workflow:** GitHub Flow on `main` (feature branches → PR → merge). Conventional Commits.

## Layout
- **`haoqi-design/`** — the reconstructed **Next.js 16 + React 19** app (the deliverable).
  Stack: Tailwind v4, @react-three/fiber + three.js (WebGL hero/scenes), Lenis smooth scroll,
  Zustand, Motion. Requires **Node ≥ 20.9** (developed on Node 22).
- **`_capture/`** — raw mirror of the production site (HTML, JS chunks, CSS, fonts, audio,
  images, 3 GLTF models, RSC payloads). Reference truth; do not edit.
- **`_analysis/`** — reverse-engineering docs: architecture, design tokens, chrome/interaction
  logic, full WebGL teardown, and a live progress log.

## Run
```bash
cd haoqi-design
npm install
npm run dev   # http://localhost:3000  (use Node 22)
```

## Status
Home page (scroll-choreographed WebGL: glass "hello" → work grid → hyperspace "Innovate" →
glass footer), chrome (theme/sound/clock+weather/cursor/globe), passcode gate (`/2026` → "TikTok"),
and 6 project pages are reconstructed. Known remaining polish is tracked in
[`_analysis/progress.md`](_analysis/progress.md) (e.g. footer glass shading, work-grid density,
fluid + lens-flare passes).
