# Architecture

## Layout

```
src/                     the library (ES modules, no build needed in Node or with import maps)
  core/                  geometry: Surface, meshes, geodesic tracing, curvature, raycast, sequencer engine
  ink/                   2D curves (SVG, fonts, L-systems) and the imprint mappings (turtle, exp, fermi, projection)
  physics/               particles on surfaces, Life-like cellular automata
  canvas/                renderer-independent layer: SurfacePlacement, surfacePatch, filmstrip, ribbon, retained strokes
  p5/                    the p5.js 2.x addon (P5ManifoldCanvas, surface helpers)
  three/                 three.js helpers: viewer, surface renderer, fat lines, ball controls
  style/                 shared appearance settings
  index.js               the pure layers + the p5 addon in one module (no three.js)
  browser.js             IIFE entry: sets window.Manifold and registers the p5 addon
dist/                    p5.manifold.js and .min.js (+ sourcemaps): the one-file build for <script> tags
examples/
  p5/                    the gallery: one folder per example (index.html + sketch.js) + manifest.json
  advanced/p5, three/    full studios with control panels (imprint, particles, life, sequencer…)
  index.html             gallery page (reads p5/manifest.json)
assets/                  fonts, meshes, images used by examples
vendor/                  pinned local copies of p5, three.js, opentype.js (+ licences)
docs/                    this documentation
tests/                   run.mjs (unit/self-tests, no browser) and smoke.mjs (every page in headless Chromium)
scripts/                 build, watch, serve, shot (screenshot a page), browser helpers
paper/                   the technical monograph
experiments/             standalone playgrounds (the atlas lab)
firmware-lib/            C++ display layer for the LED cube (PlatformIO)
```

## Dependency rules

```
core  ◀──  ink  ◀──  canvas  ◀──  p5          physics (uses a Surface, imports nothing)
                                  three  ◀──  style
```

* `core`, `ink`, `physics` and `canvas` are **pure**: no DOM, no p5, no three.js. They run in Node, in a worker, in a browser. They can be ported to C++ for the firmware.
* `p5/` knows p5 and `canvas`; `three/` knows three.js. Neither is imported by the pure layers.
* Anything that is only a demo helper lives under `examples/advanced/shared/`, never in `src/`.

## Data model

* `Surface` (`core/surface.js`): `faces[]` (each a triangle chart with its own 2D frame, normal and vertices), neighbour links with precomputed rigid transition maps, vertex fans, curvature estimates. Built by `Surface.fromMesh({ positions, triangles })`.
* A *position* is `{ faceId, x, y }`; a *direction* is a 2D vector in that chart.
* A *placement frame* is `{ anchor, heading, scale, hand }`. `SurfacePlacement` (`canvas/placement.js`) wraps a frame with `advance / rotate / translate / setScale`.
* A *patch* (`surfacePatch`) is a list of textured triangles; *contours* are `{ points: [[x, y]…], closed }`; imprinted contours are lists of `{ faceId, a, b }` 3D segments.

## Building and testing

```bash
npm install            # esbuild + playwright (both dev-only)
npm run build          # src/browser.js → dist/p5.manifold.js and .min.js
npm run watch          # rebuild on change
npm run serve          # static server on http://localhost:8000
npm test               # tests/run.mjs: library self-tests, no browser
npm run smoke          # tests/smoke.mjs: link check + every page in headless Chromium
node scripts/shot.mjs examples/p5/hello/ --out /tmp/hello.png   # screenshot one page
```

The examples load `dist/p5.manifold.min.js`, so run `npm run build` after changing anything in `src/`. `dist/` is committed so that GitHub Pages and the jsDelivr CDN can serve it without a build step.

## Where things used to be

Before 0.1 the repository grew organically. The map, for old links and notes:

| Old | New |
| --- | --- |
| `manifold-core/` | `src/core/` |
| `manifold-ink/` | `src/ink/` |
| `manifold-physics/` | `src/physics/` (+ `life.js`, promoted from the Life demo) |
| `manifold-canvas/` | `src/canvas/` |
| `p5-manifold/index.js`, `p5-manifold/README.md` | `src/p5/index.js`, `docs/api/p5.md` |
| `demos/threeJS/shared/` | `src/three/` |
| `demos/shared/` | `examples/advanced/shared/` (+ `src/style/surfaceStyle.js`) |
| `demos/p5js/{particles,life,imprint,sequencer,blobchain-clock,pilot}` | `examples/advanced/p5/…` (simplified versions in `examples/p5/`) |
| `demos/threeJS/{imprint,video,life,particles}` | `examples/advanced/three/…` (`imprint` and `video` merged into one studio) |
| `demos/p5js/gallery/`, `demos/p5js/hello/` | `examples/p5/…` |
| `demos/assets/`, loose `.obj` / `.stl` files | `assets/` |
| `docs/*.md` (theory) | `docs/background/` |
| `docs/{IDEAS,LIBRARY_PLAN,…}.md` | `docs/project/` |
