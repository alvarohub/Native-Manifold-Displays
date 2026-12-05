# Native Manifold Displays

**A non-flat canvas for creative coding.** Draw, print text, play videos, run particles and cellular automata *on the skin of a 3D surface* (a cube, a torus, a Möbius band, a Klein bottle, any OBJ/STL mesh) as if it were a flat sheet of paper. Straight lines are geodesics, images and letters unfold across edges and corners, and the physics is intrinsic to the surface instead of being projected onto it.

Works with **p5.js 2.x** (a drop-in addon) and **three.js** (studios), on a framework-free core that also runs in Node.

[**▶ Live gallery**](https://alvarohub.github.io/Native-Manifold-Displays/examples/) · [Getting started](docs/getting-started.md) · [Docs](docs/README.md) · [Advanced studios](https://alvarohub.github.io/Native-Manifold-Displays/examples/advanced/)

## Quick start (p5.js)

Copy [the addon](dist/p5.manifold.min.js) beside your sketch or upload it to the p5 Web Editor. In your sketch's HTML, load it after p5.js 2.x:

```html
<script src="p5.manifold.min.js"></script>
```

```js
let display, picture, place;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(cubeSurface());   // also: torusSurface(), mobiusSurface(), kleinBottleSurface()…
  display.fitView();
  place = display.createPlacement();               // a point on the surface + a heading

  picture = createGraphics(128, 128);              // anything p5 can draw
  picture.noStroke();
  picture.fill('gold');
  picture.circle(64, 64, 100);
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();
  place.advance(0.6 * min(deltaTime, 50) / 1000);  // slide along a geodesic, over edges and corners
  display.draw();
  display.imprint(picture, { placement: place, width: 0.45 });
}
```

Load the bundle after p5 (2.x; 2.3.4 is tested). Serve over `http://`; `file://` blocks fonts and images.

## What is in the box

| | |
| --- | --- |
| **Surfaces** | cube, icosphere, torus, cylinder, Platonic solids, a smooth **Möbius band**, a **Klein bottle**, paper and elastic Möbius strips, any OBJ/STL |
| **Imprint** | put *text, SVG, circles, grids, fractals, pictures, video or webcam* on a surface through one vocabulary: **Source × Mapping × Placement** ([guide](docs/imprint.md)) |
| **Geodesics** | straight-line walking across edges, cone-point handling, parallel transport and local path and distance estimates |
| **Curvature** | Gaussian and mean curvature, angle deficit, curvature tensor, as ready-made face colourings |
| **Simulations** | particles with forces and neighbour queries, Game of Life on any mesh, step sequencers |
| **Gallery** | 14 parameter-free p5 sketches, each with a live preview and a readable source file |
| **Studios** | full GUI explorers for the same features in p5.js and three.js, in `examples/advanced/` |

## Repository map

```
src/            the library (core · ink · physics · canvas · p5 · three · style)
dist/           the browser bundle: p5.manifold.js / .min.js (generated, committed)
examples/p5/    the gallery: one folder per sketch + manifest.json
examples/advanced/   full studios (p5 and three.js) with GUIs
docs/           guides, API, architecture, roadmap, background and project notes
assets/         fonts and sample media
tests/          unit tests (Node) + a headless smoke test for the gallery and studios
scripts/        build · watch · serve · screenshot helpers
vendor/p5/      pinned p5.js so every page works offline
```

More in [docs/architecture.md](docs/architecture.md).

## Develop

```bash
npm install
npm run serve     # http://localhost:8000
npm test          # unit tests
npm run build     # regenerate dist/
npm run smoke     # open every page headless and fail on console errors
```

See [CONTRIBUTING.md](CONTRIBUTING.md) to add a gallery example.

## Learn more

- [Concepts](docs/concepts.md): charts, geodesics, curvature, cone points, why a cube is "flat except at 8 corners".
- [Imprint guide](docs/imprint.md): sources, mappings and placements, and when to use which.
- [p5.js API](docs/api/p5.md) and [Core API](docs/api/core.md).
- [Roadmap](docs/roadmap.md), [background and references](docs/background/README.md), [project notes](docs/project/README.md).
- The sister project that uses this library for a physical LED-cube instrument:
  [CubicCarillon_topologicalSequencer](https://github.com/alvarohub/CubicCarillon_topologicalSequencer).

## Licence

[MIT](LICENSE) © Alvaro Cassinelli for the project code. The bundled libraries and fonts retain their own licences; see [third-party notices](vendor/README.md).
