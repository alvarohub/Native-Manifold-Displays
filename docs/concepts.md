# Concepts

The ideas you need in order to use the library. No differential geometry required; the maths is in [background/](./background/README.md).

## A surface is a bag of flat charts

A `Surface` is built from a triangle mesh (`Surface.fromMesh(mesh)`). Every triangle is a **chart**: a little flat piece of paper with its own 2D coordinates. A position on the surface is never a 3D point but

```js
{ faceId, x, y }      // which triangle, and where inside it (local 2D coordinates)
```

and a direction is a 2D vector in that triangle's chart. Walking across an edge re-expresses position and direction in the neighbour's chart with a rigid motion computed once from the 3D mesh (`p' = M·p + t`, `v' = M·v`). That single operation is *geodesic continuation*: go straight on, as if the two triangles were unfolded onto a table. Everything else (drawing, simulating, sequencing) is built from it.

Because positions are intrinsic, the surface does not need to be embedded nicely: the Klein bottle in the gallery self-intersects in 3D, but for a walker living on it, it is a perfect Klein bottle.

## Geodesics: straight lines on a curved world

A **geodesic** is the path you get by always going straight. On a cube it goes up a face, over the edge and carries on, as if the faces were folded flat. On a torus it winds around the doughnut. The library follows geodesics exactly on the mesh (`trace`, `Placement.advance`). Two consequences you will see in the gallery:

* a heading carried around a closed loop can come back *rotated* (holonomy), and
* at a **cone point** (a cube corner, a vertex with angle deficit) "straight ahead" is not unique. `trace` has a continuation rule for it; some operations (strict unfolding, `placement.advance`) refuse and throw, and `'geodesic'` mode tolerates it.

## Placement: where am I, and which way is up?

A `placement` is an anchor, a heading, a scale and a handedness: see [imprint](./imprint.md#3-placement). It is the "pen" of the library. In p5:

```js
const placement = display.createPlacement({ x: width / 2, y: height / 2 });   // under a screen pixel
placement.advance(0.6 * dt);                                                  // slide along a geodesic
display.imprint(picture, { placement, width: 0.4 });                          // draw with it
```

**Handedness** (`placement.hand`, ±1) changes sign across an orientation-reversing seam. A picture carried once around the Möbius band therefore comes back mirrored: see [Video on a Möbius band](../examples/p5/video-on-mobius/). [SVG on a Klein bottle](../examples/p5/svg-on-klein/) shows how to place readable paths on two differently oriented folds of one surface.

## Three ways to put things on a surface

| You want | Use | Rendering |
| --- | --- | --- |
| a picture or video as a sticker | `display.imprint(image, …)` | textured triangles clipped to the patch |
| outlines: text, SVG, fractals, trails | `display.contours(…)`, `display.drawSegments(…)` | 3D line segments lifted a hair above the surface |
| a value per cell: Life, a sequencer, curvature maps | `display.setFaceColors(colors)` | one colour per face in a single draw call |

All three are different *renderings* of the same intrinsic data. See [imprint](./imprint.md) for the vocabulary (Source × Mapping × Placement).

## Physics and sound on the surface

* `ParticleSystem` (`src/physics`): particles with inertia that move along geodesics, with pair forces measured as surface distances, springs, fields and annealing.
* `Sequence` / `Band` / `SCALES` (`src/core/sequencer.js`): read-heads walking geodesics and triggering notes when they cross armed cells: the engine of the Cube Carillon instrument.
* `lifeStep` / `cellAdjacency` (`src/physics`, `src/core`): cellular automata on the cells of any mesh; neighbours come from mesh connectivity, not from a grid.

## Orientation in p5 (why your text is upright)

p5's WEBGL world is mirror-handed (screen *y* points down). The addon corrects this once, at its boundary, so imprints are upright and un-mirrored when you look at the surface from outside. Two practical rules:

* use the default camera orientation (or `camera(x, y, z, 0, 0, 0, 0, 1, 0)`) and then `display.fitView()`. p5's `up` argument names the direction that ends up pointing *down* on screen, so a "z-up" camera shows everything upside-down;
* `createPlacement({ x, y })` anchors under a *screen* pixel, with heading to the screen's right, so a text placed there reads naturally.

## Which surface helpers exist?

`cubeSurface`, `torusSurface`, `icosphereSurface`, `tetrahedronSurface`, `dodecahedronSurface`, `stellatedDodecahedronSurface`, `twistedTriTorusSurface`, `mobiusSurface` (smooth analytic band), `elasticMobiusSurface`, `paperMobiusSurface` (developable paper band), `kleinBottleSurface` (glass bottle), `figure8KleinSurface`, `importSurface` / `loadSurface` (OBJ/STL). Any triangle mesh works: `Surface.fromMesh({ positions, triangles })`.

Dynamic surfaces (a membrane on springs, as in the original "Möbius equalizer") are on the [roadmap](./roadmap.md): the intrinsic data model is ready for them, the current renderer assumes a static mesh.
