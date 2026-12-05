# Handoff — session 4 (2026-12-04 → 2026-12-05)

Repo: `alvarohub/Native-Manifold-Displays`, branch `main`.
Local server (from repo root): `python3 -m http.server 8001`.
Tests: `node tests/run.mjs` (`77 passed, 0 failed`).

---

## 1. What Landed in Session 4

### 1.1 Live Video / Webcam & Image Imprint (Three.js studio + minimal p5 example)

- **Library** ([manifold-canvas/patch.js](../../../src/canvas/patch.js), exported from [manifold-canvas/index.js](../../../src/canvas/index.js)):
  - `surfacePatch(surface, frame, { mode: 'geodesic' })` (alias `'unfold-relaxed'`): intrinsic
    geodesic-disk unfolding **without** the strict cone/boundary/single-sheet checks — wraps images
    and live video around curved ($K \neq 0$) or open supports (torus, Möbius, bunny). Distortion
    concentrates at curvature vertices; clipped triangles always lie on actual source faces.
    `surfacePatch` now also returns `borderSegments` (clipped patch outline, per side) and `coverage`.
    Strict `'unfold'`/`'projection'` behavior is unchanged.
  - `geodesicFilmstrip(surface, frame, { count, width, height, gap })`: a chain of patches
    parallel-transported along the straightest geodesic; on non-orientable surfaces the frame
    handedness flips `hand: +1 ↔ −1` across the seam and the tile content mirrors automatically.
  - `gridRibbonPatch(surface, { nu, nv, tilesU, uOffset, vCoverage })`: continuous tiled UV ribbon
    around structured quad-grid manifolds (faces = 2·nu·nv: Möbius band, torus, twisted triangular
    torus); falls back to a contiguous `geodesicFilmstrip` on non-grid meshes.
  - **Bug fix** in [manifold-ink/src/imprint.js](../../../src/ink/imprint.js) `translateFrame`:
    heading transport across boundary reflections now rotates into the reflected travel direction
    (angle-preserving) instead of applying the raw trace matrix (needed for Möbius rim bounces).
  - New tests in [tests/surface-patch.test.mjs](../../../tests/surface-patch.test.mjs): geodesic mode across
    cube corners, filmstrip handedness reversal on the Möbius band, ribbon clipping.

- **Full studio** — [demos/threeJS/video/](demos/threeJS/video/): webcam (`getUserMedia`, graceful
  fallback), video/image file drop, and four animated procedural feeds designed to expose mirroring
  (chirality test card with R/L marks + radar sweep, spectrum equalizer, asymmetric cybernetic gaze,
  isometric grid). Three mapping modes: geodesic decal (also strict `unfold` and `projection`),
  filmstrip with per-tile frame delay (ring buffer of 160 canvases at 320×240), and full-band ribbon
  wrap. Frame masks (cinema sprocket, circular porthole) via canvas compositing; patch meshes are
  `DoubleSide` (non-orientable bands show both faces) with negative polygon offset; optional
  spotlight-lit (`MeshStandardMaterial`) video. Live 2D preview mirrors when `hand = −1`, with a
  handedness badge and flip counter. Click-to-place, Shift+drag glide, flip L↔R button.

- **Minimal p5 example** — [demos/p5js/gallery/video.js](../../../examples/p5/video-on-mobius/sketch.js)
  (`video.html`, linked from the gallery index): a ~55-line classic `setup()`/`draw()` sketch —
  `cam = createCapture(VIDEO)`, `display.imprint(cam, { placement, width: 0.7, mode: 'geodesic' })`
  on the Möbius band, sliding until the feed returns mirrored. Animated radar `p5.Graphics`
  stand-in until the camera streams (or if denied); a `createVideo(...)` file variant is one
  commented line. `display.imprint()` accepts `p5.MediaElement` directly (no addon change needed).

### 1.2 Offline-capable demos: CDN by default, local `vendor/` fallback

- [vendor/](vendor/) holds pinned local copies: three.js 0.160.0 (+ `lines/` addons used by
  `FatSegments`), p5 2.3.4 ESM, opentype.js 1.3.4; [demos/assets/fonts/](demos/assets/fonts/) holds
  the four Google Fonts (Shrikhand, Pacifico, Archivo Black, Chewy).
- [demos/shared/libLoader.js](../../../examples/advanced/shared/libLoader.js) (classic script, runs before any module):
  probes CDN health by **actually importing the module** (HEAD requests proved unreliable behind
  redirects/ad-blockers — a passed probe doubles as the real load, so there is no double download),
  injects the import map (CDN or local per specifier), loads classic scripts (opentype) with
  `onerror` fallback, then injects the page's main module. Used by all `demos/threeJS/` pages and
  `experiments/geodesic-surfaces/`.
- **p5 is NOT loaded through the import map** on purpose: importing p5 triggers its global-mode
  auto-start (`Promise.all([waitForDocumentReady(), i18n]).then(_globalInit)`), which races slow
  CDN imports — `createManifoldCanvas` was intermittently undefined in classic sketches. Instead
  [demos/p5js/shared/p5Loader.js](../../../examples/advanced/p5/shared/p5Loader.js) (ES module) imports p5 from the CDN
  with a 4 s timeout, falls back to `vendor/p5/p5.esm.js`, and holds p5's auto-instantiation via
  `window.mocha` (p5's only test-env gate) until [p5Sketch.js](../../../examples/advanced/p5/shared/p5Sketch.js) calls
  `startGlobal()` after `registerAddon`. Deterministic regardless of CDN latency.
- Fonts: `<option>` values are CDN URLs again; every `loadFont` call site tries the CDN first and
  retries `demos/assets/fonts/<basename>.ttf` on failure (threeJS/p5 imprint studios,
  blobchain-clock, gallery/svg.js).
- Browser-verified on a pristine origin (no-store server): all 16 demo/lab pages load with zero
  console errors, online (CDN) and with local fallback. Note: `python3 -m http.server` sends no
  cache headers, so browsers heuristic-cache stale modules after edits — hard-refresh (⇧⌘R) when in
  doubt.

## 2. State & Next Steps

- `node tests/run.mjs`: **77 passed, 0 failed** (includes the new geodesic/filmstrip/ribbon tests).
- The three.js video studio runs at ~120 fps on the Möbius band; filmstrip tiles show delayed frames
  (time-trail), ribbon mode wraps the whole band continuously and the mirror flip is visible in a
  single frame.
- Possible next steps: p5 `display.imprint` could expose `geodesicFilmstrip`/`gridRibbonPatch` for
  minimal p5 ribbon sketches; a video input could also feed the sequencer/blobchain demos; the
  three.js video studio could record/export the wrapped result. p5 gallery examples should stay
  short and idiomatic — new features land as ~30–60 line `setup()`/`draw()` sketches, not panels.

## 3. p5 Look & Feel Pass (post-commit feedback)

- **Corrugated band fixed**: `P5_DEFAULT_STYLE.edges` in [p5-manifold/index.js](../../../src/p5/index.js)
  now uses `mode: 'feature'` with a 20° threshold (+10° fade), so only true creases and boundary
  rims are drawn — the dense triangulation/ribs on relaxed meshes (elastic Möbius) no longer show.
  Same convention as the three.js demos (which hide/suppress coplanar diagonals).
- **`display.orbit(sensitivity)`**: PeasyCam-style orbiting for sketches — `orbitControl(s, s, 1, {
  freeRotation: true })`. p5's default constrained `_orbit` inverts the up vector at the poles,
  which reversed horizontal drag when upside-down; `freeRotation` always follows the pointer.
  (The three.js demos keep their drag-ball control with rim spin — not ported, per direction.)
- **`display.fitView(margin = 1.1)`**: frames the surface's bounding sphere (keeps view direction;
  also sets near/far planes scaled to the surface — p5's default pixel-scale clipping planes
  otherwise hide a unit-scale surface entirely). Used by the video sketch instead of hand-tuned
  `camera(...)`/`perspective(...)` numbers.
- **`placement.hand` getter** ([manifold-canvas/placement.js](../../../src/canvas/placement.js)):
  frame handedness ±1 directly on the placement — sketches read `placement.hand` instead of
  `display.placementFrame(placement).hand`.
- All five classic p5 sketches (hello, circle, text, svg, video) now use `display.orbit()`;
  the video sketch is the readability reference, with comments explaining the intrinsic-motion
  try/catch bounce and the handedness readout.
