# Core API (framework-free)

Everything below is plain ES modules with no DOM, p5.js or three.js dependency. It runs in Node, in a Web Worker and in any browser. Import from the layer barrels:

```js
import { Surface, torusMesh, trace } from 'native-manifold-displays/core';
import { imprint, parseSVGPath } from 'native-manifold-displays/ink';
import { ParticleSystem, lifeStep } from 'native-manifold-displays/physics';
import { surfacePatch, ManifoldCanvas } from 'native-manifold-displays/canvas';
```

In the browser the same names are on the `Manifold` global (see [p5 API](./p5.md)). Layer rules are in [architecture](../architecture.md): `core` imports nothing, `ink` imports `core`, `physics` imports nothing, `canvas` imports `ink` + `core`.

## `core`: surfaces, geodesics, curvature

### Surface

A `Surface` is a triangle mesh wrapped as an atlas of charts. Every face is a flat 2D triangle with its own local coordinates, glued to its neighbours along edges. That is why a walk can cross a fold, a seam or a Möbius twist without any special case.

| Member | Description |
| --- | --- |
| `Surface.fromMesh(mesh, { name })` | Build from `{ positions: [[x,y,z]…], triangles: [[i,j,k]…] }` (the format every `*Mesh` generator returns) |
| `Surface.fromCharts(faces, meta)` / `fromEmbeddedCharts` | Build from hand-made flat charts |
| `surface.faces`, `surface.vertices`, `surface.mesh` | Charts and the embedding |
| `surface.centroid(faceId)`, `barycentric`, `fromBarycentric`, `contains` | Locate points in a face |
| `surface.normal(faceId)`, `normalAt(point)` | Unit normals |
| `surface.to3D(point)` | Chart point `{faceId,x,y}` → `[x,y,z]` |
| `surface.eulerCharacteristic()`, `totalDeficit()`, `vertexCones()` | Topology and cone-point data |
| `surface.raycast(origin, dir)` | Ray → surface point (or `null`) |

### Geodesics (`trace`, `develop`, `logMap`…)

| Function | Purpose |
| --- | --- |
| `trace(surface, point, dir, length, opts)` | Walk a straight line ("dead reckoning"); returns `{ end, dir, polyline, crossings, events, … }` (every edge crossing is recorded) |
| `firstExit`, `surface.stepHead(head, dt, opts)` | Single-step helpers for interactive walkers |
| `vertexFan`, `holonomy`, `coneContinuation` | Behaviour at cone points: fan of faces, angle defect, and the continuation rule |
| `transportAlong(surface, crossings, vec)` | Parallel-transport a vector along a trace |
| `GeodesicDisk`, `develop(surface, faceId, R, { straight })` | Unfold a disk of radius `R` around a face into the plane. `straight: true` keeps only faces reached by straight rays from the centre, so plane distances are surface distances even on saddle regions (used by particle neighbour search) |
| `logMap(surface, a, b, { straight })`, `distance(surface, a, b)`, `geodesicBetween(surface, a, b)` | Local distance, direction and path estimates, not an exact global metric. `logMap` unfolds with `straight: true` by default and falls back to the plain unfolding when no straight ray reaches `b`. Check `converged` on a shooting result. |
| `geodesicSearch(surface, a, b, { rays })` | Shoots straight geodesics from `a` in many directions and refines the nearest hits on `b` by Newton steps. Returns the shortest one found, `{ polyline, length, gap, converged, candidates }`, or `null`. Not a certified global shortest path: on a mesh the shortest path may bend round a saddle vertex. |
| `tautPath(surface, a, b)` | Shortest path along a triangle-mesh surface, pulled taut like a string through a corridor of faces. Straight except where it wraps saddle vertices. Returns `{ polyline, length, bends: [{ vertex, angleSum, turn }], faces }`, or `null` if `b` is unreachable. Locally shortest (no shorter path nearby), not certified globally shortest. |
| `shortestPath(surface, a, b)` | Reserved for an exact global solver. Currently throws `ERR_NOT_IMPLEMENTED`; see [Geodesic motion](../background/GEODESIC_MOTION.md). |

Quick example, in plain Node:

```js
import { Surface, torusMesh, trace } from './src/core/index.js';

const s = Surface.fromMesh(torusMesh(1.4, 0.5, 64, 32));
const walk = trace(s, s.centroid(0), [1, 0], 6.0); // start point, direction, length
console.log(walk.polyline.length, 'points, ended in face', walk.end.faceId);
```

### Curvature

`vertexAreas`, `vertexNormals`, `gaussianCurvature` (angle deficit per vertex), `gaussianCurvatureAt(point)`, `meanCurvature`, `dihedralAngles`, `surfaceEdges`, `faceCurvatureTensors`, `curvatureTensor`, `curvatureAt(point, dir)`, `normalAt(point)`, `eigen2`.

### Fields

`VertexField` and `FaceField` hold scalar values on a surface: `sample(point)` interpolates at a surface point, `VertexField` also gives `gradient(faceId)` and `smoothed(iterations, lambda)`. `vertexNeighbours(surface)` gives the vertex adjacency.

### Mesh generators and tools

Generators (all return `{ positions, triangles }`):

`cubeMesh`, `icosphereMesh`, `torusMesh`, `cylinderMesh`, `planeMesh`, `tetrahedronMesh`, `octahedronMesh`, `dodecahedronMesh`, `stellatedDodecahedronMesh`, `twistedTriTorusMesh`, **`mobiusBandMesh`** (smooth, analytic), `elasticMobiusMesh` (relaxed ribbon), `paperMobiusMesh` (developable paper strip), **`kleinBottleMesh`** (figure-8), **`glassKleinMesh`** (classic glass bottle, one sheet).

Tools: `parseOBJ`, `parseSTL`, `importMesh(filename, data)`, `weldVertices`, `cleanMesh`, `orientTriangles`, `orientOutward`, `normalizeMesh`, `meshStats`, `writeBinarySTL`, `triangleNormal`, `triangleArea`, `cellAdjacency`.

### Sequencer data

`Sequence`, `Band`, `SCALES`, `SCALE_NAMES`, `NOTE_NAMES`: musical state for the sequencer demos (no audio code; sound is up to you).

### Vectors

Plain-array helpers: `add3 sub3 scl3 dot3 cross3 len3 norm3 lerp3`, `add2 sub2 scl2 dot2 cross2 len2 perp2 norm2 angleOf2 fromAngle2`, 2×2 matrices `mat2 apply2 matMul2 rot2 det2 …`, rigid transforms `composeRigid invertRigid applyRigid`.

## `ink`: curves and imprints

A **contour** is `{ points: [[x,y]…], closed: boolean }` in a flat plane. `ink` turns text, SVG, L-systems and shapes into contours, and puts contours on a surface. The vocabulary is explained in [imprint](../imprint.md).

| Function | Purpose |
| --- | --- |
| `parseSVGPath(d)`, `contoursFromCommands` | SVG path data → contours |
| `circleContour`, `rectContour`, `lsystemContours`, `expandLSystem`, `LSYSTEMS` | Generated curves (fractals included) |
| `resampleContour`, `polylineLength`, `turningAngles`, `contoursBBox`, `transformContours` | Curve utilities |
| `makeFrame(anchor, heading, scale, hand)`, `rotateFrame`, `scaleFrame`, `translateFrame`, `frameFromPoint` | The placement frame: where the plane touches the surface |
| `imprint(surface, contours, frame, mode)` | `mode` = `'turtle' \| 'exp' \| 'fermi' \| 'projection'` |
| `imprintTurtle`, `traceTurtle`, `imprintExp`, `imprintFermi`, `imprintProjection` | Each mapping on its own |
| `closureGap(surface, points)` | Estimate of the endpoint separation of a curve intended to close |
| `liftContour` | Offset a result along the normal to avoid z-fighting |

## `physics`: simulations on the surface

| Export | Purpose |
| --- | --- |
| `ParticleSystem(surface, { drag, maxSpeed, temperature, trail, seed })` | Particles that live *on* the surface and move by geodesic steps: `add(point, velocity)`, `addRandom(n)`, `addForce(f)`, `step(dt, substeps)` |
| `pairForce`, `springForce`, `uniformField`, `customForce` | Force builders |
| `parseLifeRule('B3/S23')`, `lifeStep(alive, adjacency, rule)`, `LIFE_PATTERNS` | Game of Life on any cell graph; build the graph with `cellAdjacency(mesh, cellOfTriangle)` from `core` |

## `canvas`: retained drawing model

`ManifoldCanvas` owns a surface, a placement frame and a list of retained paths. The p5 addon extends it. The three.js studio uses the same geometry functions with its own `SurfaceView` renderer.

| Export | Purpose |
| --- | --- |
| `ManifoldCanvas` | `path(contour, opts)`, `clear()`, `paths`, `setFrame(frame)`, `dispose()` |
| `imprintContours(surface, frame, contours, { mode, lift })` | Imprint with any mode; returns `{ segments, gaps, meanGap, dropped }` |
| `SurfacePlacement`, `unprojectRay` | Click/ray → placement frame |
| `surfacePatch(surface, frame, { width, height, mode, depth })` | Picture patch: `mode` = `'unfold' \| 'geodesic' \| 'projection'` |
| `geodesicFilmstrip`, `gridRibbonPatch`, `projectContours` | The other picture/curve layouts |

See also the [p5 API](./p5.md) for the user-facing addon built on these.
