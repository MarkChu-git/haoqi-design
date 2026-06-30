# Sticker particle system (WebGL) — extracted config (chunk 7758f29a)

NOT a DOM/physics-engine drag. It is a WebGL textured-quad PARTICLE system in the R3F scene.
Textures: /sticker_img/s_01.png .. s_12.png (12). Preloaded via TextureLoader.

config s5 (world units):
  particleCount: 12
  spawnWidth: 32, spawnHeight: 24      // ambient spawn region (top of screen)
  clickSpawnWidth: 24, clickSpawnHeight: 24  // click-burst spawn region around cursor
  positionY: 24                        // spawn Y (top), they fall downward
  fallDistance: 48                     // recycle after falling this far
  fallSpeed: 1.8                       // downward speed
  windStrength: 1.8, windFrequency: 0.3 // horizontal sway (sin wind)
  rotationSpeed: 0.8                   // per-particle spin
  zDepth: 4, zOffset: -6               // depth spread
  scale: 1.4, clickScale: 1.4

Behavior: ambient stickers drift/fall from the top, swaying (wind) + spinning; CLICK spawns a
burst of stickers at the cursor (click effect). Pointer also curls them (uCurlStrength, shared with
the fluid curl). Gestures via @use-gesture (filterTaps/swipe/velocity present in bundle).
