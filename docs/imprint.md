# Imprinting: putting a flat picture on a curved surface

A surface is not flat, so "drawing on it" needs a decision: *which* distances and angles of your flat picture do you want to keep? Everything in this library that puts a picture on a surface answers three questions, and every demo, API call and GUI uses the same three words:

| Question | Word | Meaning |
| --- | --- | --- |
| **What** do I put on the surface? | **Source** | a flat picture: *curves* (text, SVG, fractal…) or *pixels* (image, video, canvas) |
| **How** is it carried onto the surface? | **Mapping** | the rule that turns flat coordinates into points of the surface |
| **Where**, and facing which way? | **Placement** | an anchor point, a heading and a scale, which you can slide along geodesics |

```
Source (flat)  ──Mapping──▶  patch / curves on the Surface
        ▲                          ▲
        └──── Placement {anchor, heading, scale, hand} ────┘
```

## 1. Source

| Kind | Examples | p5 call | Library call |
| --- | --- | --- | --- |
| **Curves** (vector) | text outlines, SVG paths, circle, grid, L-system fractals | `display.contours(contours, opts)` | `imprintContours`, `projectContours`, `imprint` |
| **Pictures** (raster) | `p5.Graphics`, `p5.Image`, video, webcam, any canvas | `display.imprint(image, opts)` | `surfacePatch`, `geodesicFilmstrip`, `gridRibbonPatch` |

Build curves with `svgContours(pathString, { width })`, `font.textToPaths(...)`, `Manifold.lsystemContours(...)`, `Manifold.circleContour(...)`. For pictures, anything p5 can draw into a `p5.Graphics` is a source, and `p5.MediaElement` feeds (`createCapture(VIDEO)`, `createVideo`) work live.

## 2. Mapping

The key (`mode`) is the same word in the p5 addon, the library and the three.js studio.

### Mappings for curves

| `mode` | Name | What is preserved | Behaviour |
| --- | --- | --- | --- |
| `'turtle'` | **Dead reckoning** | each segment's length and each turning angle | Walks the curve like a robot, going straight (geodesic) and turning by the same angles. A closed drawing may not close on a curved surface. The **closure gap** measures the distance between its endpoints, not the rotation of a transported heading (holonomy). |
| `'exp'` | **Exponential map** ("decal") | distance and direction *from the anchor* | A point at polar `(r, θ)` in the drawing goes to the end of the geodesic of length `r` leaving the anchor at angle `θ`. Closed curves stay closed; distortion grows with the distance from the anchor and with curvature. |
| `'fermi'` | **Fermi coordinates** ("geodesic graph paper") | distance to a baseline geodesic and position along it | A point `(s, t)` is reached by walking `s` along the baseline geodesic and then `t` along the perpendicular geodesic. Straight lines parallel to the baseline stay equidistant from it. |
| `'projection'` | **Normal projection** | nothing intrinsic (the shadow of a slide projector) | Lays the drawing on the anchor's tangent plane and casts each point along the surface normal (or a given direction) onto the surface; points that miss are dropped. Natural on gentle convex surfaces; it fails around the silhouette. |
| `'patch'` (p5 only, default) | **Patch** | nothing intrinsic (orthogonal projection, exactly clipped) | The drawing is projected orthogonally onto the triangles around the anchor, inside a `width × height` patch, and clipped exactly at triangle edges. Robust for small drawings (the drawing must fit inside the patch), no cone-point problems. |

### Mappings for pictures

| `mode` | Name | What is preserved | Behaviour |
| --- | --- | --- | --- |
| `'geodesic'` (alias `'unfold-relaxed'`; **p5 default**) | **Geodesic unfold** | local triangle geometry, not all distances across a curved patch | Unfolds faces outward from the anchor and tolerates cone points. Distortion or cuts can appear where different unfolding paths disagree. |
| `'unfold'` | **Strict unfold** | everything (an isometry) | Only for developable regions (flat, or folded like a cube without covering a corner); throws if the picture would cover a cone point. |
| `'projection'` | **Normal projection** | nothing intrinsic | Orthogonal projection from the anchor's tangent plane; `depth` says how far it reaches. |
| `geodesicFilmstrip` (library) | **Filmstrip** | one frame per tile, parallel-transported | A time trail: each tile along a baseline geodesic shows the feed a bit earlier. |
| `gridRibbonPatch` (library) | **Ribbon** | wraps a quad-grid band | The picture is wrapped around a whole band or strip. |

### Which one should I use?

* **Text, logos, pictures that must look like a sticker:** `'geodesic'` (pictures) or `'exp'`/`'patch'` (curves).
* **Something that must keep drawing lengths and angles exactly, like a robot's path:** `'turtle'`.
* **A drawing that must close:** `'exp'` or `'fermi'` (`'turtle'` will show you the gap).
* **Small outlines that must simply sit on the surface, robustly:** `'patch'`.
* **A coordinate grid, or things following a road:** `'fermi'`.
* **Quick and dirty on convex objects:** `'projection'`.

## 3. Placement

A placement is `{ anchor, heading, scale, hand }`:

* **anchor**: a point of the surface (a face and its local 2D coordinates, never a 3D position),
* **heading**: the direction of the picture's x axis in the tangent plane,
* **scale**: surface units per drawing unit,
* **hand** (±1): the picture's handedness relative to its chart. A ray placement starts on the side you hit. The sign changes at each orientation-reversing seam, so text carried once around a Möbius band comes back mirrored.

In p5, `display.createPlacement({ x, y, scale })` anchors the placement under a screen pixel, and `placement.advance(d)`, `.rotate(a)` and `.translate(dx, dy)` move it along geodesics, carrying the heading by parallel transport. A placement can fail (`advance` throws at a cone vertex or at the rim of an open surface): catch the exception and turn around.

## 4. Quick reference: the same idea in each layer

```js
// p5 addon (global mode)
display.imprint(graphics, { placement, width: 0.5, mode: 'geodesic' });       // pictures
display.contours(svgContours(path, { width: 0.8 }), { placement, mode: 'exp' }); // curves

// library (any JS, any renderer)
import { surfacePatch, imprintContours } from 'native-manifold-displays/canvas';
const patch = surfacePatch(surface, frame, { width: 0.5, mode: 'geodesic' });
const strokes = imprintContours(surface, frame, contours, { mode: 'turtle' });
```

See [concepts](./concepts.md) for the surface model, the [p5 API](./api/p5.md) for options, and [Drawing on surfaces](./background/DRAWING_ON_SURFACES.md) for the mathematics (Theorema Egregium, the Darboux frame, the four obstructions).

In the three.js [imprint studio](../examples/advanced/three/imprint/index.html) the same vocabulary appears as three panel sections: **Source**, **Mapping**, **Placement**.
