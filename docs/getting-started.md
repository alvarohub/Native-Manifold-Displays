# Getting started

For p5, start with `createManifoldCanvas()`. For three.js, use `SurfaceView` with the same geometry engine.

## 1. p5.js web editor (fastest)

In the [p5.js web editor](https://editor.p5js.org/), choose a 2.x release (2.3.4 is tested). Upload [the bundled addon](../dist/p5.manifold.min.js) to your sketch and load it after p5 in `index.html`:

```html
<script src="p5.manifold.min.js"></script>
```

Then paste a sketch:

```js
let display, picture, place;

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  display = createManifoldCanvas(cubeSurface());
  display.fitView();
  place = display.createPlacement();            // under the middle of the canvas

  picture = createGraphics(128, 128);           // anything p5 can draw
  picture.noStroke();
  picture.fill('gold');
  picture.circle(64, 64, 100);
}

function draw() {
  background(15);
  ambientLight(110);
  directionalLight(200, 200, 200, -1, 1, -1);
  display.orbit();                              // drag to orbit, wheel to zoom

  place.advance(0.6 * min(deltaTime, 50) / 1000);   // slide along a geodesic, over edges and corners
  display.draw();
  display.imprint(picture, { placement: place, width: 0.45 });
}
```

The bundle registers the addon and exposes the framework-free library as `Manifold` (`Manifold.ParticleSystem`, `Manifold.lsystemContours`…). A local copy keeps your sketch reproducible without depending on an unpublished package or a moving branch.

## 2. A local project

```
my-sketch/
  index.html
  sketch.js
  p5.min.js                  # from https://p5js.org/download/ (2.x)
  p5.manifold.min.js         # from dist/ in this repository
```

```html
<script src="p5.min.js"></script>
<script src="p5.manifold.min.js"></script>
<script src="sketch.js"></script>
```

Look at [examples/p5/hello](../examples/p5/hello/) for a complete page with the full-window styling. Serve the folder over `http://` (`npx serve`, `python3 -m http.server`): `loadFont`, `loadImage` and ES modules do not work from `file://`.

## 3. p5 instance mode

```js
new p5((p) => {
  let display;
  p.setup = () => {
    p.createCanvas(400, 400, p.WEBGL);
    display = p.createManifoldCanvas(p.torusSurface());   // addon methods live on the instance
    display.fitView();
  };
  p.draw = () => {
    p.background(15);
    p.ambientLight(110);
    display.orbit();
    display.draw();
  };
}, document.getElementById('container'));
```

See the `instance-mode` example for two independent manifolds in one page.

## 4. ES modules / bundlers / Node

Until the npm release, run `npm install /path/to/Native-Manifold-Displays` in your consuming project to use these package imports. The framework-free layers need no renderer dependency.

```js
import { Surface, torusMesh, trace } from 'native-manifold-displays/core';
import { manifoldAddon } from 'native-manifold-displays/p5';   // registers on a p5 2.x instance: p5.registerAddon(manifoldAddon)
```

`core`, `ink`, `physics` and `canvas` have no DOM or p5 dependency and run in Node. This is what `npm test` exercises.

```js
const surface = Surface.fromMesh(torusMesh(1.4, 0.5, 64, 32));
const here = surface.centroid(surface.faces[0].id);               // { faceId, x, y }
```

## 5. three.js

In a bundled project, install `three@0.160.0` alongside the local package. Give the canvas a container with a nonzero height (e.g. `<div id="stage" style="height:70vh"></div>`), then:

```js
import { Surface, torusMesh } from 'native-manifold-displays/core';
import { createViewer } from 'native-manifold-displays/three/viewer.js';
import { SurfaceView } from 'native-manifold-displays/three/surfaceView.js';

const { scene, camera, renderer, controls } = createViewer(document.querySelector('#stage'));
const view = new SurfaceView(scene, renderer);
view.setSurface(Surface.fromMesh(torusMesh(1.4, 0.5, 64, 32)));
renderer.setAnimationLoop(() => {
  controls.update();
  view.fitResolution();
  renderer.render(scene, camera);
});
```

See the [imprint studio](../examples/advanced/three/imprint/) for images, video, SVG and text. The studios also show how to run directly in a browser with an import map rather than a bundler.

## Running the repository locally

```bash
git clone https://github.com/alvarohub/Native-Manifold-Displays.git
cd Native-Manifold-Displays
npm install
npm run serve          # http://localhost:8000/
npm test
```

## Troubleshooting

| Symptom | Cause |
| --- | --- |
| text is upside down | you set a custom `up` vector in `camera()`; use the default and `display.fitView()` |
| `createPlacement` throws | the chosen pixel is not on the surface (a hole, or background): pick another pixel |
| `placement.advance` throws | the walk reached a cone point (cube corner) or the rim of an open surface: catch it and `placement.rotate(PI)` |
| `imprint`/`contours` throws "patch" errors | the patch covers more than a single sheet (too big for the surface, or straddling a self-intersection): use a smaller `width` |
| `createManifoldCanvas is not a function` | the bundle loaded before p5, or p5 is 1.x (needs 2.x) |
| fonts or images do not load | open the page over `http://`, not `file://` |
