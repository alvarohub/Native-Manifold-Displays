# p5.manifold gallery: how to write an example

Every folder here is one self-contained sketch: `index.html` + `sketch.js`, plain classic-script p5.js (global mode), no build step, no controls panel. The gallery page ([../index.html](../index.html)) embeds them in iframes and shows `sketch.js` next to the result, so **the sketch has to be readable by a beginner**.

```
examples/p5/<slug>/index.html   loads p5 + dist/p5.manifold.min.js + sketch.js, one-line caption
examples/p5/<slug>/sketch.js    the whole example (aim for 40–90 lines, hard limit 120)
examples/p5/shared/example.css  full-window canvas + caption styling (do not duplicate)
examples/p5/manifest.json       gallery listing: groups, and per sketch slug, group, title, blurb, concept, keys
```

Start from [hello/](./hello/): copy its `index.html`, change the `<title>` and the caption, write a new `sketch.js`.

## Rules

1. **Global mode** (`setup`/`draw`) unless the example is *about* instance mode.
2. **No GUI** (no sliders, selects, dat.gui, DOM panels). The sketch just runs. Interaction is limited to what p5 gives for free: drag to orbit (`display.orbit()`), wheel to zoom, a click, and a *few* keys, announced in the caption and listed in the manifest `keys`. Shared conventions: **space** = next world (surface), **T** = x-ray (cycle opaque → half → quarter see-through), **R** = restart/reseed. Tell a click from an orbit drag by the distance between press and release (< 5 px).
3. Canvas = whole window: `createCanvas(windowWidth, windowHeight, WEBGL)`, and
   ```js
   function windowResized() { resizeCanvas(windowWidth, windowHeight); display.fitView(); }
   ```
4. Frame the surface with `display.fitView()` in `setup()`. Do **not** hand-tune `camera()` with a custom `up` vector: p5's `up` argument names the direction that ends up pointing *down* on screen, which makes imprints upside-down. If you want a different viewing direction, call `camera(x, y, z, 0, 0, 0, 0, 1, 0)` first (default up) and then `display.fitView()`.
5. Lights, once per frame, before `display.draw()`:
   ```js
   background(15);
   ambientLight(110);
   directionalLight(200, 200, 200, -1, 1, -1);
   display.orbit();
   ```
6. Time-based motion: `const dt = min(deltaTime, 50) / 1000;` and speed in surface-units per second. Never frame-count based.
7. **Walking can fail.** `placement.advance()` throws when the walk reaches a cone vertex (a cube corner), the rim of an open surface (Möbius band) or any other place where "straight ahead" is undefined. Catch it and turn around (`placement.rotate(PI)`), or pick another heading. Imprints (`display.imprint`, `display.contours`) throw when the patch cannot be a single sheet (too big for the surface, or straddling a self-intersection). Keep patches small relative to the surface and wrap risky calls in `try/catch` so the animation never dies.
8. Placement starts under a screen pixel: `display.createPlacement({ x, y })` (default: the canvas centre, heading = screen-right). Do it in `setup()` *after* `fitView()`. It throws if the pixel misses the surface (a hole, or empty background), so pick pixels that are on the object.
9. The sketch must be deterministic enough to look good in the first second and for several minutes. No blank start, no "click to begin" (except audio: browsers need a gesture; show "click to start" in the caption and render something meanwhile).
10. Assets: only from this repository (`../../../assets/…`); fonts via `loadFont('../../../assets/fonts/…')` (p5 2.x: `await loadFont(...)` in an `async function setup()`). No webcam by default (opt-in with a key), no network except the vendored scripts.
11. Comment the *idea*, not the syntax: one header comment (what you see, which manifold feature it shows) and a few lines where something non-obvious happens.
12. Code style: 2 spaces, single quotes, semicolons, `const`/`let`. Names in English.
13. **X-ray needs the overlay.** `faces: { xray: true, opacity }` makes the surface see-through, but ink drawn *after* `display.draw()` is still hidden behind the nearest sheet. Draw ink inside `display.draw({ overlay: () => { … } })` instead; the overlay runs twice per frame (once per pass), so compute and move things *before* the call and only draw inside it:
    ```js
    display.setOptions({ faces: { xray: xray > 0, opacity: [1, 0.5, 0.25][xray], color: xray ? '#8fa9d0' : '#34465c' } });
    display.draw({ overlay: () => display.drawSegments(segments) });
    ```
14. Vary the world: not everything on a torus. `kleinBottleSurface()` (the glass bottle), the STL Klein bottle (`await loadSurface('../../../assets/models/Klein_Bottle.stl')`, cache it), Möbius bands, cube, ball.

## Cheat sheet (p5 2.x + `dist/p5.manifold.min.js`)

Surfaces (all return a `Surface`; pass to `createManifoldCanvas`):
`cubeSurface(size=2, div=1)`, `torusSurface(R=1.4, r=0.5, nu=64, nv=32)`, `icosphereSurface(subdiv=5, radius=1.2)`,
`tetrahedronSurface()`, `dodecahedronSurface()`, `stellatedDodecahedronSurface()`, `twistedTriTorusSurface()`,
`mobiusSurface()` (smooth analytic band), `elasticMobiusSurface()`, `paperMobiusSurface()` (developable paper band),
`kleinBottleSurface(nu=144, nv=36)` (the classic glass bottle: one closed, one-sided sheet whose neck passes through the wall; quads in (u, v) order, `nv` even),
`figure8KleinSurface()` (figure-8 immersion), `importSurface(filename, text|arrayBuffer)` → `{ surface }` (OBJ/STL),
`await loadSurface(url)` → `{ surface }` (fetch + import, e.g. `'../../../assets/models/Klein_Bottle.stl'`).

Display (`display = createManifoldCanvas(surface)`):

| call | what it does |
| --- | --- |
| `display.draw({ faces, edges, vertices, overlay })` | draws the support surface (`edges:false` hides the edge lines); `overlay: () => {…}` draws ink so that x-ray shows it through the surface |
| `display.setOptions({ faces: { color, opacity, xray, source } })` | restyle at run time (x-ray, custom colours, curvature paint) |
| `display.fitView(margin=1.1)` / `display.orbit()` | frame the surface / drag-orbit + wheel zoom (call `orbit()` every frame) |
| `display.createPlacement({ x, y, scale })` | anchor on the surface under screen pixel (x, y), heading = screen-right; also `{ origin, direction, heading }` for an explicit 3D ray |
| `placement.advance(d)`, `.rotate(angle)`, `.translate(dx, dy)`, `.hand` | geodesic walk / turn / slide in the local frame; `hand` changes sign at a Möbius/Klein orientation reversal |
| `display.imprint(img, { placement, width, height, mode, depth })` | texture a `p5.Graphics` / `p5.Image` / video onto the surface. `mode`: `'geodesic'` (default, wraps across edges, tolerates cone points), `'unfold'` (strict isometry, throws near cone points), `'projection'` (tangent-plane projection along the normal, `depth` = how far) |
| `display.contours(contours, { placement, mode, width, height, depth, stroke, strokeWidth })` | draw vector outlines. `mode`: `'patch'` (default; clipped projection), `'turtle'` (dead reckoning along geodesics), `'exp'` (exponential map), `'fermi'` (geodesic graph paper), `'projection'` |
| `svgContours(pathString, { width })` | SVG path (or `font.textToPaths(...)` joined) → contours, y-up, centred, `width` surface units |
| `display.pick(px, py)` | ray-cast screen pixel → `{ faceId, point, x, y, … }` or `null` |
| `display.setFaceColors(colors)` | `F` hex strings, `4F` RGBA floats, or `12F` per corner; first use shows them without extra options |
| `display.drawSegments(segments, { stroke, strokeWidth })`, `retainSegments`/`drawRetainedSegments`, `drawMarkers(...)` | raw 3D lines / dots on the surface |

Library namespace (global `Manifold`): everything in `src/core`, `src/ink`, `src/physics`, `src/canvas`, e.g.
`Manifold.ParticleSystem`, `Manifold.lifeStep`, `Manifold.parseLifeRule`, `Manifold.cellAdjacency(mesh, cellOfTriangle, { by })` (one cell ID per triangle in the array),
`Manifold.lsystemContours`, `Manifold.LSYSTEMS`, `Manifold.expandLSystem`, `Manifold.trace`,
`Manifold.Sequence`, `Manifold.vertexFan`, `Manifold.gaussianCurvature`, `Manifold.geodesicSearch(surface, a, b)` (a straight path between two points; not certified shortest),
`Manifold.imprintContours`, `Manifold.resampleContour`, `Manifold.uniformField`, `Manifold.pairForce`, … (see `src/*/index.js` for the full export list).
`display.surface.mesh` is the `{ positions, triangles }` the surface was built from.

Why `'geodesic'` and not a projection: the point of this library is that a picture on the surface is *unfolded* (geodesic distances are preserved), not projected along a direction. Use `'projection'` only when you want that look on purpose.

## Checking your example

```bash
npm run serve                                   # http://localhost:8000/examples/p5/<slug>/
node scripts/shot.mjs examples/p5/<slug>/ --out /tmp/<slug>.png --delays 3000,4000,4000
```
`shot.mjs` loads the page in headless Chromium (software WebGL), prints `{"errors":[…],"ink":[…]}` and writes one PNG per delay. `errors` must be empty, `ink` (fraction of non-background pixels) must be > 0.02, and **look at the PNGs**: text upright and not mirrored, nothing clipped, motion visible between shots. `node tests/smoke.mjs` runs every example listed in `manifest.json`.
